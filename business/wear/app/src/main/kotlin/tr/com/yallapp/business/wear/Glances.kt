package tr.com.yallapp.business.wear

import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import androidx.wear.protolayout.ActionBuilders
import androidx.wear.protolayout.ColorBuilders.argb
import androidx.wear.protolayout.DimensionBuilders.expand
import androidx.wear.protolayout.LayoutElementBuilders.Column
import androidx.wear.protolayout.LayoutElementBuilders.LayoutElement
import androidx.wear.protolayout.LayoutElementBuilders.Spacer
import androidx.wear.protolayout.DimensionBuilders.dp
import androidx.wear.protolayout.ModifiersBuilders.Clickable
import androidx.wear.protolayout.ResourceBuilders.Resources
import androidx.wear.protolayout.TimelineBuilders.Timeline
import androidx.wear.protolayout.material3.Typography
import androidx.wear.protolayout.material3.materialScope
import androidx.wear.protolayout.material3.primaryLayout
import androidx.wear.protolayout.material3.text
import androidx.wear.protolayout.types.layoutString
import androidx.wear.protolayout.types.LayoutColor
import androidx.wear.tiles.RequestBuilders
import androidx.wear.tiles.TileBuilders.Tile
import androidx.wear.tiles.TileService
import androidx.wear.watchface.complications.data.ComplicationData
import androidx.wear.watchface.complications.data.ComplicationType
import androidx.wear.watchface.complications.data.LongTextComplicationData
import androidx.wear.watchface.complications.data.MonochromaticImage
import androidx.wear.watchface.complications.data.PlainComplicationText
import androidx.wear.watchface.complications.data.ShortTextComplicationData
import androidx.wear.watchface.complications.datasource.ComplicationRequest
import androidx.wear.watchface.complications.datasource.SuspendingComplicationDataSourceService
import com.google.common.util.concurrent.ListenableFuture
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.guava.future
import kotlinx.coroutines.withContext
import java.util.Locale

/** The chosen shop's day for the tile and the watch face: read now, else the last one. */
private fun glance(context: Context): Day? {
    val account = Session.stored(context)
    if (account.token == null) return null
    val app = Session.prefs(context).getString("app", null)
    return (Api(context, account).day(app) as? Answer.Ok)?.value ?: Api.lastDay(context, app)
}

/** 315 The tile: sales today, and the orders waiting. A tap opens the app. */
class TodayTile : TileService() {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)

    override fun onTileRequest(request: RequestBuilders.TileRequest): ListenableFuture<Tile> = scope.future {
        val day = glance(this@TodayTile)
        val account = Session.stored(this@TodayTile)
        val words = Session.words(this@TodayTile, account.lang)
        Tile.Builder()
            .setResourcesVersion("1")
            // Again about every 15 minutes, and when the phone hears of an order.
            .setFreshnessIntervalMillis(15 * 60_000L)
            .setTileTimeline(Timeline.fromLayoutElement(layout(this@TodayTile, words, request.deviceConfiguration, account.token != null, day)))
            .build()
    }

    override fun onTileResourcesRequest(request: RequestBuilders.ResourcesRequest): ListenableFuture<Resources> =
        scope.future { Resources.Builder().setVersion("1").build() }

    override fun onDestroy() {
        scope.cancel()
        super.onDestroy()
    }

    companion object {
        fun layout(context: Context, words: Context, device: androidx.wear.protolayout.DeviceParametersBuilders.DeviceParameters, signedIn: Boolean, day: Day?): LayoutElement {
            val open = Clickable.Builder()
                .setId("open")
                .setOnClick(
                    ActionBuilders.LaunchAction.Builder().setAndroidActivity(
                        ActionBuilders.AndroidActivity.Builder().setPackageName(context.packageName).setClassName(MainActivity::class.java.name).build(),
                    ).build(),
                ).build()
            return materialScope(context, device, allowDynamicTheme = false) {
                val ivory = LayoutColor(0xFFF4EFE6.toInt())
                val soft = LayoutColor(0xFFB9B6CC.toInt())
                val ember = LayoutColor(0xFFFF7A47.toInt())
                primaryLayout(
                    onClick = open,
                    titleSlot = { text((day?.app?.name ?: "Yallapp Business").layoutString, color = soft, maxLines = 1) },
                    mainSlot = {
                        if (day?.app == null) {
                            text(words.getString(if (signedIn) R.string.offline else R.string.sign_in).layoutString, typography = Typography.BODY_SMALL, color = ivory, maxLines = 5)
                        } else {
                            Column.Builder().setWidth(expand())
                                .addContent(text(words.getString(R.string.sales_today).layoutString, typography = Typography.LABEL_SMALL, color = soft))
                                .addContent(text((day.sales?.text ?: "0").layoutString, typography = Typography.NUMERAL_SMALL, color = ivory, maxLines = 1))
                                .addContent(Spacer.Builder().setHeight(dp(4f)).build())
                                .apply { if (day.rates != null) addContent(text(day.rates.layoutString, typography = Typography.BODY_EXTRA_SMALL, color = soft, maxLines = 1)) }
                                .build()
                        }
                    },
                    bottomSlot = if (day?.app == null) null else ({
                        text("${words.getString(R.string.waiting)} ${digits(day.waiting)}".layoutString, typography = Typography.TITLE_SMALL, color = if (day.waiting > 0) ember else soft, maxLines = 1)
                    }),
                )
            }
        }
    }
}

/** 315 On the watch face: the orders waiting (short), with today's sales (long). */
class WaitingComplication : SuspendingComplicationDataSourceService() {
    override fun getPreviewData(type: ComplicationType): ComplicationData? = data(this, type, 3, "₺4,250")

    override suspend fun onComplicationRequest(request: ComplicationRequest): ComplicationData? {
        val day = withContext(Dispatchers.IO) { glance(this@WaitingComplication) }
        return data(this, request.complicationType, day?.takeIf { it.app != null }?.waiting, day?.sales?.text)
    }

    companion object {
        fun data(context: Context, type: ComplicationType, waiting: Int?, sales: String?): ComplicationData? {
            val words = Session.words(context, Session.stored(context).lang)
            fun plain(text: String) = PlainComplicationText.Builder(text).build()
            val icon = MonochromaticImage.Builder(android.graphics.drawable.Icon.createWithResource(context, R.drawable.ic_stat_yallapp)).build()
            val open = PendingIntent.getActivity(context, 315, Intent(context, MainActivity::class.java), PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
            val count = waiting?.let(::digits) ?: "–"
            val said = plain("${words.getString(R.string.complication_name)}: $count")
            return when (type) {
                ComplicationType.SHORT_TEXT -> ShortTextComplicationData.Builder(plain(count), said).setMonochromaticImage(icon).setTapAction(open).build()
                ComplicationType.LONG_TEXT -> LongTextComplicationData.Builder(plain("${words.getString(R.string.waiting)} $count"), said).setTitle(plain(sales ?: "Yallapp")).setMonochromaticImage(icon).setTapAction(open).build()
                else -> null
            }
        }
    }
}

/** Western digits in every language, as the phone app writes them. */
fun digits(n: Int): String = String.format(Locale.ROOT, "%d", n)
