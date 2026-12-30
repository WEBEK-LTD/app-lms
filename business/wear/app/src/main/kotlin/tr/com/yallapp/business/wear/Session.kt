package tr.com.yallapp.business.wear

import android.content.ComponentName
import android.content.Context
import android.content.SharedPreferences
import android.content.res.Configuration
import androidx.wear.tiles.TileService
import androidx.wear.watchface.complications.datasource.ComplicationDataSourceUpdateRequester
import com.google.android.gms.wearable.DataEvent
import com.google.android.gms.wearable.DataEventBuffer
import com.google.android.gms.wearable.DataItem
import com.google.android.gms.wearable.DataMapItem
import com.google.android.gms.wearable.Wearable
import com.google.android.gms.wearable.WearableListenerService
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.tasks.await
import kotlinx.coroutines.withContext
import java.util.Locale

/**
 * 315 The account on the watch. The phone app (WatchLink.kt) keeps one data
 * item for its watches, `/yallapp/session`: the Owner API's address, the
 * watch's own token (it opens `/watch…` only and stops with the phone's
 * sign-in) and the app's language; an empty token is signed out. Wear OS
 * gives it only to the app with the same name and signature. A second item,
 * `/yallapp/refresh`, changes when a new order comes or one is answered on
 * the phone.
 */
object Session {
    const val PATH = "/yallapp/session"
    const val REFRESH = "/yallapp/refresh"

    data class Account(val api: String, val token: String?, val lang: String)

    private val state = MutableStateFlow<Account?>(null)

    /** Null until read once. */
    fun account(context: Context): StateFlow<Account?> {
        if (state.value == null) state.value = stored(context)
        return state
    }

    /** Changes when the phone says there's something new. */
    val news = MutableStateFlow(0L)

    fun prefs(context: Context): SharedPreferences = context.getSharedPreferences("yb_watch", Context.MODE_PRIVATE)

    fun stored(context: Context): Account = prefs(context).let {
        Account(it.getString("api", null).orEmpty(), it.getString("token", null), it.getString("lang", null) ?: Locale.getDefault().language)
    }

    fun keep(context: Context, account: Account) {
        val before = stored(context)
        if (before == account) {
            state.value = account
            return
        }
        prefs(context).edit().apply {
            // Another account, or signed out: nothing of the shop stays on the watch.
            if (account.token == null || account.api != before.api) for (key in prefs(context).all.keys) if (key.startsWith("day_") || key == "app") remove(key)
            putString("api", account.api)
            putString("lang", account.lang)
            if (account.token == null) remove("token") else putString("token", account.token)
        }.apply()
        state.value = account
        refreshGlances(context)
    }

    /** Signed out on the server: the watch says so until the phone signs in again. */
    fun signedOut(context: Context) = keep(context, stored(context).copy(token = null))

    fun read(context: Context, item: DataItem) {
        when (item.uri.path) {
            PATH -> {
                val map = DataMapItem.fromDataItem(item).dataMap
                val api = map.getString("api").orEmpty()
                // Only over https, wherever it came from.
                if (!api.startsWith("https://")) return
                keep(context, Account(api, map.getString("token")?.ifEmpty { null }, map.getString("lang") ?: "en"))
            }
            REFRESH -> {
                news.value = DataMapItem.fromDataItem(item).dataMap.getLong("at")
                refreshGlances(context)
            }
        }
    }

    /** What the phone left while the watch's app wasn't running. */
    suspend fun catchUp(context: Context) = withContext(Dispatchers.IO) {
        runCatching {
            val items = Wearable.getDataClient(context).dataItems.await()
            try {
                items.filter { it.uri.path == PATH }.forEach { read(context, it) }
            } finally {
                items.release()
            }
        }
        Unit
    }

    /** The tile and the watch face's number, read again. */
    fun refreshGlances(context: Context) {
        runCatching { TileService.getUpdater(context).requestUpdate(TodayTile::class.java) }
        runCatching { ComplicationDataSourceUpdateRequester.create(context, ComponentName(context, WaitingComplication::class.java)).requestUpdateAll() }
    }

    /** Resources in the app's language, whatever the watch's. */
    fun words(context: Context, lang: String): Context =
        context.createConfigurationContext(Configuration(context.resources.configuration).apply { setLocale(Locale.forLanguageTag(lang)) })
}

class PhoneListener : WearableListenerService() {
    override fun onDataChanged(events: DataEventBuffer) {
        for (event in events) if (event.type == DataEvent.TYPE_CHANGED) Session.read(this, event.dataItem)
    }
}
