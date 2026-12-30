package tr.com.yallapp.business

import android.content.Context
import com.google.android.gms.wearable.PutDataMapRequest
import com.google.android.gms.wearable.Wearable

/**
 * 315 The phone's side of Yallapp Business on Wear OS (business/wear). One
 * data item, `/yallapp/session`, carries the Owner API's address, the
 * watch's own token (it opens the API's `/watch` paths only, and stops with
 * this phone's sign-in) and the app's language to the person's watches: Wear
 * OS hands it only to the app of the same name and signature. An empty token
 * is signed out. `/yallapp/refresh` changes with a new order, and when one is
 * answered here. A phone without Google Play services or a watch: nothing.
 */
object WatchLink {
    private const val SESSION = "/yallapp/session"
    private const val REFRESH = "/yallapp/refresh"

    fun configure(context: Context, api: String?, token: String?, lang: String?) {
        if (api == null) return
        put(context, SESSION) {
            putString("api", api)
            putString("token", token.orEmpty())
            putString("lang", lang ?: "en")
        }
    }

    fun refresh(context: Context) = put(context, REFRESH) { putLong("at", System.currentTimeMillis()) }

    private fun put(context: Context, path: String, fill: com.google.android.gms.wearable.DataMap.() -> Unit) {
        runCatching {
            Wearable.getDataClient(context.applicationContext)
                .putDataItem(PutDataMapRequest.create(path).apply { dataMap.fill() }.asPutDataRequest().setUrgent())
        }
    }
}
