package tr.com.yallapp.business.wear

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder
import java.time.Instant

/* 315 What the watch reads and does (docs/api/owner.yaml, `/watch…`). */

data class Money(val cents: Long, val text: String)
data class Shop(val id: String, val name: String)

/** A row of the latest orders. */
data class Recent(val id: Long, val source: String, val number: String, val customer: String?, val total: String, val status: String, val waiting: Boolean, val at: Instant?)

data class Day(
    val apps: List<Shop>,
    val app: Shop?,
    val sales: Money?,
    val orders: Int,
    val waiting: Int,
    val week: List<Long>,
    val weekTotal: String?,
    /** The rates' source, shown under converted money in its own words. */
    val rates: String?,
    val recent: List<Recent>,
    val updated: Instant?,
)

data class Line(val quantity: String, val name: String, val note: String?, val total: String?)

/** An order's next step; accepting a food order asks its [minutes]. */
data class Action(val id: String, val label: String, val minutes: List<Int>)

data class Order(
    val id: Long,
    val source: String,
    val number: String?,
    val status: String,
    val lines: List<Line>,
    val customer: String?,
    val phone: String?,
    val address: String?,
    val note: String?,
    val total: String,
    val payment: String?,
    val actions: List<Action>,
)

sealed interface Answer<out T> {
    data class Ok<T>(val value: T) : Answer<T>

    /** Signed out: the phone signs in again. */
    data object SignedOut : Answer<Nothing>

    /** The server said no, in the person's words. */
    data class Refused(val code: String, val message: String) : Answer<Nothing>

    data object Offline : Answer<Nothing>
}

class Api(private val context: Context, private val account: Session.Account) {
    /** The shop's day; the last one is kept for when the watch is offline. */
    fun day(appId: String?): Answer<Day> {
        val answer = call("GET", "/watch?rates=1" + if (appId != null) "&app_id=${enc(appId)}" else "")
        if (answer is Answer.Ok) Session.prefs(context).edit().putString("day_${appId.orEmpty()}", answer.value.toString()).apply()
        return answer.map(::dayOf)
    }

    fun order(appId: String, source: String, id: Long): Answer<Order> = call("GET", path(appId, source, id)).map(::orderOf)

    fun move(appId: String, source: String, id: Long, action: String, minutes: Int?): Answer<Order> =
        call("POST", path(appId, source, id), JSONObject().put("action", action).apply { if (minutes != null) put("minutes", minutes) }).map(::orderOf)

    private fun path(appId: String, source: String, id: Long) = "/watch/orders/${enc(source)}/$id?app_id=${enc(appId)}"

    private fun enc(value: String) = URLEncoder.encode(value, "UTF-8")

    private fun call(method: String, path: String, body: JSONObject? = null): Answer<JSONObject> {
        val token = account.token ?: return Answer.SignedOut
        return runCatching<Answer<JSONObject>> {
            val connection = URL(account.api + path).openConnection() as HttpURLConnection
            connection.requestMethod = method
            connection.connectTimeout = 15_000
            connection.readTimeout = 20_000
            connection.instanceFollowRedirects = false
            connection.setRequestProperty("Authorization", "Bearer $token")
            connection.setRequestProperty("Accept", "application/json")
            connection.setRequestProperty("Accept-Language", account.lang)
            try {
                if (body != null) {
                    connection.doOutput = true
                    connection.setRequestProperty("Content-Type", "application/json")
                    connection.outputStream.use { it.write(body.toString().toByteArray()) }
                }
                val status = connection.responseCode
                val text = (if (status < 400) connection.inputStream else connection.errorStream)?.bufferedReader()?.use { it.readText() }.orEmpty()
                when {
                    status == 401 -> {
                        Session.signedOut(context)
                        Answer.SignedOut
                    }
                    status == 200 -> Answer.Ok(JSONObject(text))
                    status in 400..499 -> JSONObject(text).let { Answer.Refused(it.optString("code"), it.optString("message")) }
                    else -> Answer.Offline
                }
            } finally {
                connection.disconnect()
            }
        }.getOrDefault(Answer.Offline)
    }

    companion object {
        fun lastDay(context: Context, appId: String?): Day? =
            Session.prefs(context).getString("day_${appId.orEmpty()}", null)?.let { runCatching { dayOf(JSONObject(it)) }.getOrNull() }

        private fun <A, B> Answer<A>.map(to: (A) -> B): Answer<B> = when (this) {
            is Answer.Ok -> runCatching<Answer<B>> { Answer.Ok(to(value)) }.getOrDefault(Answer.Offline)
            is Answer.Refused -> this
            Answer.SignedOut -> Answer.SignedOut
            Answer.Offline -> Answer.Offline
        }

        private fun JSONObject.text(key: String): String? = if (isNull(key)) null else optString(key).ifBlank { null }
        private fun JSONArray?.objects(): List<JSONObject> = if (this == null) emptyList() else (0 until length()).map(::getJSONObject)
        private fun time(value: String?): Instant? = value?.let { runCatching { Instant.parse(it) }.getOrNull() }

        fun dayOf(json: JSONObject): Day {
            val app = json.optJSONObject("app")
            val week = app?.optJSONObject("week")
            return Day(
                apps = json.optJSONArray("apps").objects().map { Shop(it.getString("id"), it.getString("name")) },
                app = app?.let { Shop(it.getString("id"), it.getString("name")) },
                sales = app?.optJSONObject("sales")?.let { Money(it.getLong("amount_cents"), it.getString("formatted")) },
                orders = app?.optInt("orders") ?: 0,
                waiting = app?.optInt("waiting") ?: 0,
                week = week?.optJSONArray("days").objects().map { it.getLong("amount_cents") },
                weekTotal = week?.optJSONObject("total")?.text("formatted"),
                rates = app?.optJSONObject("converted")?.text("attribution"),
                recent = app?.optJSONArray("recent").objects().map {
                    Recent(it.getLong("id"), it.getString("source"), it.getString("number"), it.text("customer"), it.getJSONObject("total").getString("formatted"), it.getString("status_label"), it.optBoolean("waiting"), time(it.text("created_at")))
                },
                updated = time(json.text("updated_at")),
            )
        }

        fun orderOf(json: JSONObject) = Order(
            id = json.getLong("id"),
            source = json.getString("source"),
            number = json.text("number"),
            status = json.getString("status_label"),
            lines = json.optJSONArray("lines").objects().map { Line(it.get("quantity").toString().removeSuffix(".0"), it.getString("name"), it.text("note"), it.text("total")) },
            customer = json.text("customer"),
            phone = json.text("phone"),
            address = json.text("address"),
            note = json.text("note"),
            total = json.getJSONObject("total").getString("formatted"),
            payment = json.text("payment"),
            actions = json.optJSONArray("actions").objects().map { a -> Action(a.getString("id"), a.getString("label"), a.optJSONArray("minutes")?.let { m -> (0 until m.length()).map(m::getInt) }.orEmpty()) },
        )
    }
}

/** The shop's order numbers read after "#"; the Studio's references (F-1012) as they are. */
fun shownNumber(source: String, number: String) = if (source == "app" || source == "website") "#$number" else number
