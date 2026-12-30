package tr.com.yallapp.business.wear

import android.graphics.Bitmap
import androidx.activity.ComponentActivity
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.test.captureToImage
import androidx.compose.ui.test.hasScrollToNodeAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollToNode
import org.junit.Assume.assumeTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.io.File
import java.time.Instant

/**
 * 315 Google Play's pictures of the watch, on a made-up shop, in the listing's languages:
 * YB_WATCH_STORE=../../store/wear (from wear/app) draws them again into business/store/wear.
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [34], qualifiers = "w227dp-h227dp-small-notlong-round-watch-xhdpi")
class StorePicturesTest {
    @get:Rule val compose = createAndroidComposeRule<ComponentActivity>()

    @Test
    fun `the store's pictures`() {
        val dir = System.getenv("YB_WATCH_STORE")
        assumeTrue(dir != null)
        var shown by mutableStateOf("en" to "today")
        compose.setContent {
            val (lang, screen) = shown
            key(shown) {
                WatchFrame(lang) {
                    if (screen == "today") TodayScreen(day(lang), null, false, {}, {}, {}, { true })
                    else OrderScreen(order(lang), null, null, { _, _ -> }, {}, { true }, { true })
                }
            }
        }
        for (lang in listOf("en", "ar", "tr")) {
            val folder = File(dir!!, lang).apply { mkdirs() }
            fun shot(name: String) {
                compose.mainClock.advanceTimeBy(1_500)
                compose.waitForIdle()
                val drawn = compose.onRoot().captureToImage().asAndroidBitmap()
                File(folder, name).outputStream().use { drawn.compress(Bitmap.CompressFormat.PNG, 100, it) }
            }
            shown = lang to "today"
            shot("1_today.png")
            compose.onNode(hasScrollToNodeAction()).performScrollToNode(hasText("F-1012"))
            shot("2_orders.png")
            shown = lang to "order"
            shot("3_order.png")
            compose.onNodeWithText(order(lang).actions[0].label).performClick()
            shot("4_minutes.png")
        }
    }

    private fun say(lang: String, en: String, ar: String, tr: String) = if (lang == "ar") ar else if (lang == "tr") tr else en

    private fun day(lang: String) = Day(
        apps = listOf(Shop("a", "Kaya")),
        app = Shop("a", say(lang, "Kaya", "متجر كايا", "Kaya")),
        sales = Money(425_000, "₺4,250"),
        orders = 12,
        waiting = 3,
        week = listOf(300_000, 500_000, 400_000, 600_000, 200_000, 700_000, 500_000),
        weekTotal = "₺32,000",
        rates = null,
        recent = listOf(
            Recent(1042, "app", "1042", say(lang, "Mona", "منى", "Mine"), "₺250", say(lang, "Paid", "مدفوع", "Ödendi"), true, null),
            Recent(12, "food", "F-1012", say(lang, "Omar", "عمر", "Ömer"), "₺480", say(lang, "New", "جديد", "Yeni"), true, null),
            Recent(7, "website", "2210", say(lang, "Sara", "سارة", "Selin"), "₺1,120", say(lang, "Completed", "مكتمل", "Tamamlandı"), false, null),
        ),
        updated = Instant.parse("2026-12-30T10:05:00Z"),
    )

    private fun order(lang: String) = Order(
        id = 12,
        source = "food",
        number = "F-1012",
        status = say(lang, "New", "جديد", "Yeni"),
        lines = listOf(
            Line("2", say(lang, "Koshari", "كشري", "Mantı"), say(lang, "Large, no onions", "كبير، بدون بصل", "Büyük, soğansız"), "₺300"),
            Line("1", say(lang, "Lemonade", "ليموناضة", "Limonata"), null, "₺180"),
        ),
        customer = say(lang, "Omar Hassan", "عمر حسن", "Ömer Demir"),
        phone = null,
        address = say(lang, "12 Tahrir St, Dokki", "12 شارع التحرير، الدقي", "Moda Cd. 12, Kadıköy"),
        note = null,
        total = "₺480",
        payment = say(lang, "Cash", "نقدًا", "Nakit"),
        actions = listOf(Action("accept", say(lang, "Accept", "قبول", "Kabul et"), listOf(10, 20, 30))),
    )
}
