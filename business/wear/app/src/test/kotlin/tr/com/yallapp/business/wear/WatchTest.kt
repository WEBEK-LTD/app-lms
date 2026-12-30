package tr.com.yallapp.business.wear

import android.content.Context
import android.graphics.Bitmap
import androidx.activity.ComponentActivity
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.captureToImage
import androidx.compose.ui.test.hasScrollToNodeAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollToNode
import androidx.test.core.app.ApplicationProvider
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.io.File

/** 315 The watch: what the server says is read right, and every screen on a round watch. YB_WATCH_SHOTS=dir also keeps pictures of them. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [34], qualifiers = "w227dp-h227dp-small-notlong-round-watch-xhdpi")
class WatchTest {
    @get:Rule val compose = createAndroidComposeRule<ComponentActivity>()
    private val context: Context get() = ApplicationProvider.getApplicationContext()

    private fun money(cents: Int, text: String) = """{"amount_cents":$cents,"currency":"TRY","formatted":"$text"}"""
    private fun row(id: Int, source: String, number: String, who: String, total: String, status: String, waiting: Boolean) =
        """{"id":$id,"source":"$source","number":"$number","customer":"$who","total":${money(100, total)},"status":"processing","status_label":"$status","waiting":$waiting,"created_at":"2026-12-30T10:00:00.000Z"}"""

    private fun day(ar: Boolean = false) = Api.dayOf(
        JSONObject(
            """{"apps":[{"id":"a","name":"Kaya"},{"id":"b","name":"Kaya Café"}],"app":{"id":"a","name":"${if (ar) "متجر كايا" else "Kaya"}","date":"2026-12-30","sales":${money(425000, "₺4,250")},"orders":12,"waiting":3,"converted":null,
            "recent":[${row(1042, "app", "1042", if (ar) "منى" else "Mona", "₺250", if (ar) "مدفوع" else "Paid", true)},${row(12, "food", "F-1012", if (ar) "عمر" else "Omar", "₺480", if (ar) "جديد" else "New", true)},${row(7, "website", "2210", "Sara", "₺1,120", if (ar) "مكتمل" else "Completed", false)}],
            "week":{"currency":"TRY","total":${money(2100000, "₺21,000")},"days":[${listOf(3, 5, 4, 6, 2, 7, 5).joinToString(",") { """{"date":"2026-12-24","amount_cents":${it * 100000}}""" }}]}},"updated_at":"2026-12-30T10:05:00.000Z"}""",
        ),
    )

    private fun order(source: String, actions: String) = Api.orderOf(
        JSONObject(
            """{"id":12,"source":"$source","number":"F-1012","status_label":"New","created_at":null,"lines":[{"quantity":2,"name":"Koshari","note":"Large, No onions","total":"₺300"},{"quantity":1.5,"name":"Lemonade","note":null,"total":"₺180"}],
            "customer":"Mona Hassan","phone":"+201001112222","address":"12 Tahrir St, Dokki","note":"Ring twice","total":${money(48000, "₺480")},"payment":"Cash","actions":$actions}""",
        ),
    )

    private fun show(name: String, lang: String = "en", content: @Composable () -> Unit) {
        compose.setContent { WatchFrame(lang, content) }
        compose.mainClock.advanceTimeBy(1_000)
        shot(name)
    }

    private fun shot(name: String) {
        val dir = System.getenv("YB_WATCH_SHOTS") ?: return
        val bitmap = compose.onRoot().captureToImage().asAndroidBitmap()
        File(dir).mkdirs()
        File(dir, "$name.png").outputStream().use { bitmap.compress(Bitmap.CompressFormat.PNG, 100, it) }
    }

    private fun scrollTo(text: String) = compose.onNode(hasScrollToNodeAction()).performScrollToNode(hasText(text, substring = true))

    @Before
    fun clean() = Session.prefs(context).edit().clear().apply()

    @Test
    fun `the day is read, and today shows it whole`() {
        val opened = mutableListOf<String>()
        show("today") { TodayScreen(day(), null, false, {}, { opened += "${it.source}/${it.id}" }, {}, { true }) }
        compose.onNodeWithText("₺4,250").assertIsDisplayed()
        compose.onNodeWithText("Kaya").assertIsDisplayed()
        scrollTo("₺21,000")
        shot("today-week")
        scrollTo("F-1012")
        shot("today-orders")
        compose.onNodeWithText("F-1012").performClick()
        assertEquals(listOf("food/12"), opened)
        scrollTo("Your apps")
        scrollTo("Updated")
    }

    @Test
    fun `in Arabic, right to left, with Western digits`() {
        show("today-ar", "ar") { TodayScreen(day(ar = true), null, false, {}, {}, {}, { true }) }
        compose.onNodeWithText("مبيعات اليوم").assertIsDisplayed()
        compose.onNodeWithText("12").assertIsDisplayed()
        scrollTo("#1042")
        shot("today-ar-orders")
    }

    @Test
    @Config(qualifiers = "w192dp-h192dp-small-notlong-round-watch-xhdpi")
    fun `on the smallest watch, in Turkish`() {
        show("today-tr-small", "tr") { TodayScreen(day(), Answer.Offline, false, {}, {}, {}, { true }) }
        compose.onNodeWithText("₺4,250").assertIsDisplayed()
        scrollTo("Güncellenemedi")
    }

    @Test
    fun `accepting a food order asks the minutes first`() {
        val asked = mutableListOf<Pair<String, Int?>>()
        show("order") { OrderScreen(order("food", """[{"id":"accept","label":"Accept","minutes":[10,20,30]}]"""), null, null, { a, m -> asked += a.id to m }, {}, { true }, { true }) }
        compose.onNodeWithText("F-1012").assertIsDisplayed()
        scrollTo("Koshari")
        shot("order-lines")
        scrollTo("Accept")
        compose.onNodeWithText("Accept").performClick()
        assertTrue(asked.isEmpty())
        scrollTo("20 min")
        shot("order-minutes")
        compose.onNodeWithText("20 min").performClick()
        assertEquals(listOf("accept" to 20), asked)
        scrollTo("12 Tahrir St")
        scrollTo("Call")
        shot("order-people")
    }

    @Test
    fun `an order's step is done at once, and a refusal says why`() {
        val asked = mutableListOf<String>()
        show("order-refused") { OrderScreen(order("app", """[{"id":"completed","label":"Mark completed"}]"""), Answer.Refused("invalid_status", "This order can't move to that status."), null, { a, _ -> asked += a.id }, {}, { true }, { true }) }
        scrollTo("Mark completed")
        compose.onNodeWithText("Mark completed").performClick()
        assertEquals(listOf("completed"), asked)
        scrollTo("This order can't move")
    }

    @Test
    fun `signed out, the contract, and the other apps`() {
        show("sign-in") { SignInScreen { true } }
        scrollTo("Open on phone")
    }

    @Test
    fun `a contract past its week is all there is`() {
        show("contract", "ar") { TodayScreen(day(), Answer.Refused("contract_required", "x"), false, {}, {}, {}, { true }) }
        compose.onNodeWithText("وافق على العقد", substring = true).assertIsDisplayed()
        compose.onNodeWithText("₺4,250").assertDoesNotExist()
    }

    @Test
    fun `the other apps`() {
        val chosen = mutableListOf<String>()
        show("apps") { AppsScreen(day().apps, "a") { chosen += it.id } }
        scrollTo("Kaya Café")
        compose.onNodeWithText("Kaya Café").performClick()
        assertEquals(listOf("b"), chosen)
    }

    @Test
    fun `signing out leaves nothing of the shop`() {
        Session.keep(context, Session.Account("https://yallapp.test/api/owner/v1", "yh1.x", "ar"))
        Session.prefs(context).edit().putString("day_", "{}").putString("app", "a").apply()
        assertEquals("ar", Session.stored(context).lang)
        Session.signedOut(context)
        assertNull(Session.stored(context).token)
        assertNull(Api.lastDay(context, null))
        assertNull(Session.prefs(context).getString("app", null))
    }

    @Test
    fun `the tile and the watch face are drawn`() {
        val device = androidx.wear.protolayout.DeviceParametersBuilders.DeviceParameters.Builder().setScreenWidthDp(227).setScreenHeightDp(227).setScreenDensity(2f)
            .setScreenShape(androidx.wear.protolayout.DeviceParametersBuilders.SCREEN_SHAPE_ROUND).build()
        for (lang in listOf("en", "ar", "tr")) for (d in listOf(day(), null)) for (signed in listOf(true, false)) TodayTile.layout(context, Session.words(context, lang), device, signed, d)
        for (type in listOf(androidx.wear.watchface.complications.data.ComplicationType.SHORT_TEXT, androidx.wear.watchface.complications.data.ComplicationType.LONG_TEXT)) {
            assertEquals(type, WaitingComplication.data(context, type, 3, "₺4,250")!!.type)
            assertEquals(type, WaitingComplication.data(context, type, null, null)!!.type)
        }
    }
}
