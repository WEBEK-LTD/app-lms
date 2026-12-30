package tr.com.yallapp.business

import android.app.Activity
import android.app.AlarmManager
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.res.Configuration
import android.os.Bundle
import android.os.SystemClock
import android.text.TextUtils
import android.view.View
import android.widget.ArrayAdapter
import android.widget.ListView
import android.widget.RemoteViews
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone

/**
 * 214 The home-screen widgets. 275 Four of them, each for the shop chosen
 * when it's added (asked when the account has several):
 *
 * - [ShopWidget], Today (2 × 2, wider from 4 × 2): sales today, orders today
 *   and the new orders waiting, the website's WooCommerce orders counted in.
 * - [LatestOrdersWidget] (4 × 2 and taller): the newest orders of the app and
 *   its website (275.8 and the Studio's: food, a marketplace's, shipments,
 *   rides), each opening itself in the app.
 * - [WeekWidget] (4 × 2): the last 7 days' sales as bars, with their total.
 * - [WaitingWidget] (1 × 1 and wider): the new orders waiting.
 *
 * They read `GET /widget` of the Owner API themselves (one call gives them
 * all their figures), with the widget's own token (read-only, for that
 * endpoint only; the app hands it over through the
 * `tr.com.yallapp.business/widget` channel each time it opens, kept in the
 * app's private storage), about every 15 minutes while a widget is on the
 * home screen, and at once when a new order's push arrives. The last
 * figures stay meanwhile. Words are in the app's language (not only the
 * phone's), right to left in Arabic, with Western digits; colours follow the
 * phone's light or dark mode (values-night).
 *
 * 275.9 They ask for the website's orders in another currency converted at
 * the platform's daily rates (`rates=1`): an amount with converted money
 * reads "≈ ₺1,200", and the rates' source shows under it in its own words
 * ("Rates By Exchange Rate API", as its terms ask).
 */
object WidgetData {
    private const val PREFS = "yb_widget"
    const val ACTION_REFRESH = "tr.com.yallapp.business.WIDGET_REFRESH"

    /** Every kind of widget, refreshed together. */
    val providers: List<Class<out AppWidgetProvider>> =
        listOf(ShopWidget::class.java, LatestOrdersWidget::class.java, WeekWidget::class.java, WaitingWidget::class.java)

    /** A read this recent is used again (several widgets of the same shop refreshing at once). */
    private const val FRESH_MS = 20_000L

    private fun prefs(context: Context) = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    /** From the app: where the API is, the token, and the app's language. Null token: signed out. */
    fun configure(context: Context, apiBase: String?, token: String?, lang: String?) {
        val edit = prefs(context).edit()
        if (apiBase != null) edit.putString("api", apiBase)
        if (token == null) {
            // Signed out: nothing of the shop stays on the home screen.
            edit.remove("token")
            for (key in prefs(context).all.keys) if (key.startsWith("cache_")) edit.remove(key)
        } else {
            edit.putString("token", token)
        }
        if (lang != null) edit.putString("lang", lang)
        edit.apply()
        refreshAll(context)
    }

    fun appFor(context: Context, widgetId: Int): String? = prefs(context).getString("app_$widgetId", null)

    fun setAppFor(context: Context, widgetId: Int, appId: String?) {
        val edit = prefs(context).edit()
        if (appId == null) edit.remove("app_$widgetId") else edit.putString("app_$widgetId", appId)
        edit.apply()
    }

    fun cached(context: Context, key: String): JSONObject? =
        prefs(context).getString("cache_$key", null)?.let { runCatching { JSONObject(it) }.getOrNull() }

    /** Reads `GET /widget` (off the main thread); null when signed out or offline. */
    fun fetch(context: Context, appId: String?): JSONObject? {
        val p = prefs(context)
        val token = p.getString("token", null) ?: return null
        val api = p.getString("api", null) ?: return null
        val key = appId ?: "default"
        // 275 Another widget of this shop just read it.
        if ((System.currentTimeMillis() - p.getLong("cache_at_$key", 0L)) in 0L until FRESH_MS) cached(context, key)?.let { return it }
        val query = "?rates=1" + if (appId != null) "&app_id=" + java.net.URLEncoder.encode(appId, "UTF-8") else ""
        return runCatching {
            val connection = URL("$api/widget$query").openConnection() as HttpURLConnection
            connection.connectTimeout = 10_000
            connection.readTimeout = 10_000
            connection.setRequestProperty("Authorization", "Bearer $token")
            connection.setRequestProperty("Accept", "application/json")
            p.getString("lang", null)?.let { connection.setRequestProperty("Accept-Language", it) }
            try {
                if (connection.responseCode == 401) {
                    // Signed out on the server: the widget says so until the app signs in again.
                    p.edit().remove("token").apply()
                    return null
                }
                if (connection.responseCode != 200) return null
                val body = connection.inputStream.bufferedReader().use { it.readText() }
                JSONObject(body).also {
                    p.edit().putString("cache_$key", body).putLong("cache_at_$key", System.currentTimeMillis()).apply()
                }
            } finally {
                connection.disconnect()
            }
        }.getOrNull()
    }

    fun signedIn(context: Context) = prefs(context).getString("token", null) != null

    fun widgetIds(context: Context, provider: Class<out AppWidgetProvider>): IntArray =
        AppWidgetManager.getInstance(context).getAppWidgetIds(ComponentName(context, provider))

    fun anyWidgets(context: Context): Boolean = providers.any { widgetIds(context, it).isNotEmpty() }

    /** Every widget again, from the network (a new order, the app opened, the alarm). */
    fun refreshAll(context: Context) {
        // 315 The watch's tile and its watch face too.
        WatchLink.refresh(context)
        // Read anew: the widgets of one shop then share that one read.
        val p = prefs(context)
        val edit = p.edit()
        for (key in p.all.keys) if (key.startsWith("cache_at_")) edit.remove(key)
        edit.apply()
        for (provider in providers) {
            val ids = widgetIds(context, provider)
            if (ids.isEmpty()) continue
            val intent = Intent(context, provider).apply {
                action = AppWidgetManager.ACTION_APPWIDGET_UPDATE
                putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, ids)
            }
            context.sendBroadcast(intent)
        }
    }

    /** About every 15 minutes while a widget is on the home screen (inexact: the phone batches it). */
    fun schedule(context: Context, on: Boolean) {
        val alarms = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        // ShopWidget's receiver hears the alarm whichever widgets are on the home screen.
        val intent = Intent(context, ShopWidget::class.java).apply { action = ACTION_REFRESH }
        val pending = PendingIntent.getBroadcast(context, 214, intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        if (on) {
            alarms.setInexactRepeating(AlarmManager.ELAPSED_REALTIME, SystemClock.elapsedRealtime() + AlarmManager.INTERVAL_FIFTEEN_MINUTES, AlarmManager.INTERVAL_FIFTEEN_MINUTES, pending)
        } else {
            alarms.cancel(pending)
        }
    }

    // The app's language

    fun lang(context: Context): String = prefs(context).getString("lang", null) ?: Locale.getDefault().language

    /** Resources in the app's language, whatever the phone's (night mode stays the phone's). */
    fun words(context: Context): Context {
        val config = Configuration(context.resources.configuration)
        config.setLocale(Locale(lang(context)))
        return context.createConfigurationContext(config)
    }

    /** Right to left in Arabic, whatever the phone's language. */
    fun direct(context: Context, views: RemoteViews) {
        val app = TextUtils.getLayoutDirectionFromLocale(Locale(lang(context)))
        val phone = TextUtils.getLayoutDirectionFromLocale(Locale.getDefault())
        if (app != phone) views.setInt(R.id.widget_root, "setLayoutDirection", if (app == View.LAYOUT_DIRECTION_RTL) View.LAYOUT_DIRECTION_RTL else View.LAYOUT_DIRECTION_LTR)
    }

    /** Western digits in every language, as the app writes them. */
    fun digits(n: Int): String = String.format(Locale.ROOT, "%d", n)

    // Opening the app

    /** The app opened as if a push with [data] was tapped (MainActivity hands it to the app). */
    fun openIntent(context: Context, requestCode: Int, data: JSONObject): PendingIntent {
        val intent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP
            putExtra(Ringing.EXTRA_PUSH, data.toString())
        }
        return PendingIntent.getActivity(context, requestCode, intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
    }

    /** The app opened on the orders of [appId]. */
    fun openIntent(context: Context, widgetId: Int, appId: String?): PendingIntent =
        openIntent(context, 2140000 + widgetId, JSONObject().apply {
            put("widget", "orders")
            if (appId != null) put("app_id", appId)
        })

    /** 275 The app opened on the day of [appId] (This week). */
    fun todayIntent(context: Context, widgetId: Int, appId: String?): PendingIntent =
        openIntent(context, 2760000 + widgetId, JSONObject().apply {
            put("widget", "today")
            if (appId != null) put("app_id", appId)
        })

    /** 275 The app opened on one order of Latest orders (the website's or the app's own, as their pushes do). */
    fun orderIntent(context: Context, widgetId: Int, slot: Int, appId: String, order: JSONObject): PendingIntent =
        openIntent(context, 2750000 + widgetId * 10 + slot, JSONObject().apply {
            put("app_id", appId)
            put(idKey(order.optString("source")), order.optLong("id").toString())
        })

    /** 275.8 The push data's key that opens an order of [source] on its own screen (as a push of it does). */
    fun idKey(source: String): String = when (source) {
        "website" -> "site_order_id"
        "food" -> "food_order_id"
        "market" -> "market_order_id"
        "delivery" -> "shipment_id"
        "ride" -> "ride_id"
        else -> "order_id"
    }

    /** 275.9 The rates' source under an amount with converted money (its own words, left to right in every language). */
    fun rates(views: RemoteViews, app: JSONObject?, part: String) {
        val converted = app?.optJSONObject("converted")
        val shown = converted != null && converted.optBoolean(part)
        views.setViewVisibility(R.id.widget_rates, if (shown) View.VISIBLE else View.GONE)
        if (shown) views.setTextViewText(R.id.widget_rates, converted!!.optString("attribution"))
    }

    /** The widget's size now, in dp (portrait: its width and its height). */
    fun sizeDp(manager: AppWidgetManager, widgetId: Int): Pair<Int, Int> {
        val options = manager.getAppWidgetOptions(widgetId)
        return options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0) to options.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0)
    }

    /** "Updated 14:05" from the read's own time; "Couldn't refresh" when this read failed. */
    fun footer(context: Context, words: Context, views: RemoteViews, json: JSONObject?, failed: Boolean, always: Boolean) {
        if (failed) {
            views.setViewVisibility(R.id.widget_message, View.VISIBLE)
            views.setTextViewText(R.id.widget_message, words.getString(R.string.widget_offline))
        } else if (always && json != null) {
            views.setViewVisibility(R.id.widget_message, View.VISIBLE)
            views.setTextViewText(R.id.widget_message, words.getString(R.string.widget_updated, timeOf(json)))
        } else {
            views.setViewVisibility(R.id.widget_message, View.GONE)
        }
    }

    private fun timeOf(json: JSONObject): String {
        val at = runCatching {
            SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss", Locale.ROOT).apply { timeZone = TimeZone.getTimeZone("UTC") }
                .parse(json.optString("updated_at").take(19))
        }.getOrNull() ?: Date()
        return SimpleDateFormat("HH:mm", Locale.ROOT).format(at)
    }

    /** Signed out or never read: the widget says so. */
    fun empty(context: Context, words: Context, views: RemoteViews) {
        views.setViewVisibility(R.id.widget_message, View.VISIBLE)
        views.setTextViewText(R.id.widget_message, words.getString(if (signedIn(context)) R.string.widget_offline else R.string.widget_sign_in))
    }

    /** One of two text views: the accent one while [hot]. */
    fun count(views: RemoteViews, plain: Int, accent: Int, text: String, hot: Boolean) {
        views.setTextViewText(plain, text)
        views.setTextViewText(accent, text)
        views.setViewVisibility(plain, if (hot) View.GONE else View.VISIBLE)
        views.setViewVisibility(accent, if (hot) View.VISIBLE else View.GONE)
    }
}

/** 214 What every widget does; each draws its own [render]. */
abstract class BaseShopWidget : AppWidgetProvider() {
    abstract fun render(context: Context, manager: AppWidgetManager, widgetId: Int, json: JSONObject?, failed: Boolean): RemoteViews

    override fun onEnabled(context: Context) = WidgetData.schedule(context, true)

    // The alarm stays while any widget of the app is on the home screen.
    override fun onDisabled(context: Context) = WidgetData.schedule(context, WidgetData.anyWidgets(context))

    override fun onDeleted(context: Context, appWidgetIds: IntArray) {
        for (id in appWidgetIds) WidgetData.setAppFor(context, id, null)
    }

    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action == WidgetData.ACTION_REFRESH) {
            WidgetData.refreshAll(context)
            return
        }
        super.onReceive(context, intent)
    }

    /** 275 Resized: drawn again for its new size, from the last figures. */
    override fun onAppWidgetOptionsChanged(context: Context, manager: AppWidgetManager, appWidgetId: Int, newOptions: Bundle) {
        val key = WidgetData.appFor(context, appWidgetId) ?: "default"
        manager.updateAppWidget(appWidgetId, render(context, manager, appWidgetId, WidgetData.cached(context, key), false))
    }

    override fun onUpdate(context: Context, manager: AppWidgetManager, appWidgetIds: IntArray) {
        WidgetData.schedule(context, true)
        // The last figures at once, then the network's on a thread of its own.
        for (id in appWidgetIds) {
            val key = WidgetData.appFor(context, id) ?: "default"
            manager.updateAppWidget(id, render(context, manager, id, WidgetData.cached(context, key), false))
        }
        val pending = goAsync()
        Thread {
            try {
                for (id in appWidgetIds) {
                    val appId = WidgetData.appFor(context, id)
                    val fresh = WidgetData.fetch(context, appId)
                    val shown = fresh ?: WidgetData.cached(context, appId ?: "default")
                    manager.updateAppWidget(id, render(context, manager, id, shown, fresh == null && shown != null))
                }
            } finally {
                pending.finish()
            }
        }.start()
    }
}

/** 214 Today: sales today, orders today and the new orders waiting (275 the website's counted in); wider from 4 × 2. */
class ShopWidget : BaseShopWidget() {
    override fun render(context: Context, manager: AppWidgetManager, widgetId: Int, json: JSONObject?, failed: Boolean): RemoteViews {
        val (width, _) = WidgetData.sizeDp(manager, widgetId)
        val wide = width >= 220
        val views = RemoteViews(context.packageName, if (wide) R.layout.shop_widget_wide else R.layout.shop_widget)
        val words = WidgetData.words(context)
        WidgetData.direct(context, views)
        val app = json?.optJSONObject("app")
        views.setOnClickPendingIntent(R.id.widget_root, WidgetData.openIntent(context, widgetId, app?.optString("id") ?: WidgetData.appFor(context, widgetId)))
        views.setTextViewText(R.id.widget_sales_label, words.getString(R.string.widget_sales))
        views.setTextViewText(R.id.widget_orders_label, words.getString(R.string.widget_orders))
        views.setTextViewText(R.id.widget_waiting_label, words.getString(R.string.widget_waiting))
        WidgetData.rates(views, app, "sales")
        if (app == null) {
            views.setTextViewText(R.id.widget_shop, "Yallapp Business")
            views.setTextViewText(R.id.widget_sales, "—")
            views.setTextViewText(R.id.widget_orders, "—")
            WidgetData.count(views, R.id.widget_waiting, R.id.widget_waiting_hot, "—", false)
            WidgetData.empty(context, words, views)
            return views
        }
        views.setTextViewText(R.id.widget_shop, app.optString("name"))
        views.setTextViewText(R.id.widget_sales, app.optJSONObject("sales")?.optString("formatted") ?: "0")
        views.setTextViewText(R.id.widget_orders, WidgetData.digits(app.optInt("orders")))
        val waiting = app.optInt("waiting")
        WidgetData.count(views, R.id.widget_waiting, R.id.widget_waiting_hot, WidgetData.digits(waiting), waiting > 0)
        // The time on the wide one; the small one says only when it couldn't refresh.
        WidgetData.footer(context, words, views, json, failed, wide)
        return views
    }
}

/** 275 Latest orders: the newest of the app and its website (275.8 and the Studio's), as many as fit; each opens itself. */
class LatestOrdersWidget : BaseShopWidget() {
    override fun render(context: Context, manager: AppWidgetManager, widgetId: Int, json: JSONObject?, failed: Boolean): RemoteViews {
        val views = RemoteViews(context.packageName, R.layout.widget_latest)
        val words = WidgetData.words(context)
        WidgetData.direct(context, views)
        val app = json?.optJSONObject("app")
        val appId = app?.optString("id") ?: WidgetData.appFor(context, widgetId)
        views.setOnClickPendingIntent(R.id.widget_root, WidgetData.openIntent(context, widgetId, appId))
        views.setTextViewText(R.id.widget_title, words.getString(R.string.widget_latest_name))
        views.removeAllViews(R.id.widget_rows)
        if (app == null) {
            views.setTextViewText(R.id.widget_shop, "Yallapp Business")
            WidgetData.empty(context, words, views)
            return views
        }
        views.setTextViewText(R.id.widget_shop, app.optString("name"))
        // A row is about 44dp; the title takes the rest.
        val (_, height) = WidgetData.sizeDp(manager, widgetId)
        val fit = if (height <= 0) 3 else ((height - 52) / 44).coerceIn(1, 6)
        val recent = app.optJSONArray("recent") ?: JSONArray()
        val shown = minOf(fit, recent.length())
        // 275.8 Each kind marked when they're mixed (the website's always).
        val sources = (0 until recent.length()).mapNotNull { recent.optJSONObject(it)?.optString("source") }.toSet()
        for (i in 0 until shown) {
            val order = recent.optJSONObject(i) ?: continue
            views.addView(R.id.widget_rows, row(context, words, widgetId, i, app.optString("id"), order, sources.size > 1))
        }
        if (shown == 0) {
            views.setViewVisibility(R.id.widget_message, View.VISIBLE)
            views.setTextViewText(R.id.widget_message, words.getString(if (failed) R.string.widget_offline else R.string.widget_no_orders))
        } else {
            WidgetData.footer(context, words, views, json, failed, false)
        }
        return views
    }

    private fun row(context: Context, words: Context, widgetId: Int, slot: Int, appId: String, order: JSONObject, mixed: Boolean): RemoteViews {
        val row = RemoteViews(context.packageName, R.layout.widget_order_row)
        val source = order.optString("source")
        // The shop's order numbers after "#"; the Studio's references as they are (F-1012).
        val number = order.optString("number")
        row.setTextViewText(R.id.row_number, if (source == "app" || source == "website") "#$number" else number)
        val customer = if (order.isNull("customer")) "" else order.optString("customer")
        row.setTextViewText(R.id.row_customer, customer)
        row.setViewVisibility(R.id.row_customer, if (customer.isEmpty()) View.GONE else View.VISIBLE)
        row.setTextViewText(R.id.row_status, order.optString("status_label"))
        row.setTextViewText(R.id.row_total, order.optJSONObject("total")?.optString("formatted") ?: "")
        row.setViewVisibility(R.id.row_dot, if (order.optBoolean("waiting")) View.VISIBLE else View.GONE)
        val mark = when (source) {
            "website" -> R.string.widget_website
            "food" -> R.string.widget_kind_food
            "market" -> R.string.widget_kind_market
            "delivery" -> R.string.widget_kind_delivery
            "ride" -> R.string.widget_kind_ride
            else -> null
        }?.takeIf { source == "website" || mixed }
        row.setViewVisibility(R.id.row_website, if (mark != null) View.VISIBLE else View.GONE)
        if (mark != null) row.setTextViewText(R.id.row_website, words.getString(mark))
        row.setOnClickPendingIntent(R.id.row_root, WidgetData.orderIntent(context, widgetId, slot, appId, order))
        return row
    }
}

/** 275 This week: the last 7 days' sales as bars (today's in the accent, last), with their total. */
class WeekWidget : BaseShopWidget() {
    private val bars = intArrayOf(R.id.week_bar_0, R.id.week_bar_1, R.id.week_bar_2, R.id.week_bar_3, R.id.week_bar_4, R.id.week_bar_5, R.id.week_bar_6)
    private val labels = intArrayOf(R.id.week_day_0, R.id.week_day_1, R.id.week_day_2, R.id.week_day_3, R.id.week_day_4, R.id.week_day_5, R.id.week_day_6)

    override fun render(context: Context, manager: AppWidgetManager, widgetId: Int, json: JSONObject?, failed: Boolean): RemoteViews {
        val views = RemoteViews(context.packageName, R.layout.widget_week)
        val words = WidgetData.words(context)
        WidgetData.direct(context, views)
        val app = json?.optJSONObject("app")
        views.setOnClickPendingIntent(R.id.widget_root, WidgetData.todayIntent(context, widgetId, app?.optString("id") ?: WidgetData.appFor(context, widgetId)))
        views.setTextViewText(R.id.widget_title, words.getString(R.string.widget_week_name))
        views.setTextViewText(R.id.widget_sales_label, words.getString(R.string.widget_week_total))
        WidgetData.rates(views, app, "week")
        val days = app?.optJSONObject("week")?.optJSONArray("days")
        val amounts = LongArray(7) { i -> days?.optJSONObject(i)?.optLong("amount_cents") ?: 0L }
        val max = amounts.maxOrNull() ?: 0L
        val locale = Locale(WidgetData.lang(context))
        for (i in 0 until 7) {
            // A day that sold anything shows at least a sliver.
            val level = if (max <= 0 || amounts[i] <= 0) 0 else maxOf(400, (amounts[i] * 10_000 / max).toInt())
            views.setInt(bars[i], "setImageLevel", level)
            val date = days?.optJSONObject(i)?.optString("date")
            views.setTextViewText(labels[i], date?.let { weekday(it, locale) } ?: "")
        }
        if (app == null) {
            views.setTextViewText(R.id.widget_shop, "Yallapp Business")
            views.setTextViewText(R.id.widget_sales, "—")
            WidgetData.empty(context, words, views)
            return views
        }
        views.setTextViewText(R.id.widget_shop, app.optString("name"))
        // An older server sends no week: today's sales alone stay unsaid.
        views.setTextViewText(R.id.widget_sales, app.optJSONObject("week")?.optJSONObject("total")?.optString("formatted") ?: "—")
        WidgetData.footer(context, words, views, json, failed, false)
        return views
    }

    /** The day's narrowest name in the app's language ("M", "Pzt" becomes "P"). */
    private fun weekday(date: String, locale: Locale): String = runCatching {
        val day = SimpleDateFormat("yyyy-MM-dd", Locale.ROOT).apply { timeZone = TimeZone.getTimeZone("UTC") }.parse(date)!!
        SimpleDateFormat("EEEEE", locale).apply { timeZone = TimeZone.getTimeZone("UTC") }.format(day)
    }.getOrDefault("")
}

/** 275 Waiting: the new orders waiting (the app's and the website's), in the accent while there are some. */
class WaitingWidget : BaseShopWidget() {
    override fun render(context: Context, manager: AppWidgetManager, widgetId: Int, json: JSONObject?, failed: Boolean): RemoteViews {
        val views = RemoteViews(context.packageName, R.layout.widget_waiting)
        val words = WidgetData.words(context)
        WidgetData.direct(context, views)
        val app = json?.optJSONObject("app")
        views.setOnClickPendingIntent(R.id.widget_root, WidgetData.openIntent(context, widgetId, app?.optString("id") ?: WidgetData.appFor(context, widgetId)))
        views.setTextViewText(R.id.widget_waiting_label, words.getString(R.string.widget_waiting))
        // The shop's name when there's room for it (wider or taller than 1 × 1).
        val (width, height) = WidgetData.sizeDp(manager, widgetId)
        views.setViewVisibility(R.id.widget_shop, if (width >= 100 || height >= 100) View.VISIBLE else View.GONE)
        if (app == null) {
            WidgetData.count(views, R.id.widget_waiting, R.id.widget_waiting_hot, "—", false)
            views.setTextViewText(R.id.widget_shop, "Yallapp Business")
            return views
        }
        val waiting = app.optInt("waiting")
        WidgetData.count(views, R.id.widget_waiting, R.id.widget_waiting_hot, WidgetData.digits(waiting), waiting > 0)
        views.setTextViewText(R.id.widget_shop, app.optString("name"))
        return views
    }
}

/** 214 Which shop a widget shows, when the account has several (asked when it's added, and when reconfigured). */
class ShopWidgetConfigure : Activity() {
    private var widgetId = AppWidgetManager.INVALID_APPWIDGET_ID

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setResult(RESULT_CANCELED)
        widgetId = intent?.extras?.getInt(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID) ?: AppWidgetManager.INVALID_APPWIDGET_ID
        if (widgetId == AppWidgetManager.INVALID_APPWIDGET_ID) {
            finish()
            return
        }
        title = WidgetData.words(this).getString(R.string.widget_choose)
        Thread {
            val json = WidgetData.fetch(this, null) ?: WidgetData.cached(this, "default")
            val apps = json?.optJSONArray("apps")
            val ids = ArrayList<String>()
            val names = ArrayList<String>()
            if (apps != null) for (i in 0 until apps.length()) {
                val a = apps.optJSONObject(i) ?: continue
                ids.add(a.optString("id"))
                names.add(a.optString("name"))
            }
            runOnUiThread {
                // One shop (or none yet): nothing to ask.
                if (ids.size <= 1) {
                    done(ids.firstOrNull())
                    return@runOnUiThread
                }
                val list = ListView(this)
                list.adapter = ArrayAdapter(this, android.R.layout.simple_list_item_1, names)
                list.setOnItemClickListener { _, _, position, _ -> done(ids[position]) }
                setContentView(list)
            }
        }.start()
    }

    private fun done(appId: String?) {
        WidgetData.setAppFor(this, widgetId, appId)
        WidgetData.refreshAll(this)
        setResult(RESULT_OK, Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, widgetId))
        finish()
    }
}
