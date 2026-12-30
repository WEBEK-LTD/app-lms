package tr.com.yallapp.business.wear

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.lifecycle.compose.LifecycleResumeEffect
import androidx.wear.compose.navigation.SwipeDismissableNavHost
import androidx.wear.compose.navigation.composable
import androidx.wear.compose.navigation.rememberSwipeDismissableNavController
import androidx.wear.remote.interactions.RemoteActivityHelper
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.guava.await
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

/** 315 Yallapp Business on the watch: today, the latest orders, and an order's next step. */
class MainActivity : ComponentActivity() {
    /** From the tile and the watch face: the shop they show. */
    private var asked by mutableStateOf<String?>(null)

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        asked = intent.getStringExtra(EXTRA_APP)
        setContent {
            val account by Session.account(this).collectAsState()
            val news by Session.news.collectAsState()
            WatchFrame(account?.lang ?: "en") {
                val scope = rememberCoroutineScope()
                val nav = rememberSwipeDismissableNavController()
                val signed = account?.takeIf { it.token != null }
                var appId by remember(signed?.token == null) { mutableStateOf(asked ?: Session.prefs(this).getString("app", null)) }
                var day by remember(signed?.token == null, appId) { mutableStateOf(if (signed == null) null else Api.lastDay(this, appId)) }
                var trouble by remember { mutableStateOf<Answer<Nothing>?>(null) }
                var reading by remember { mutableStateOf<Job?>(null) }
                val read = {
                    if (signed != null && reading?.isActive != true) {
                        reading = scope.launch {
                            val answer = withContext(Dispatchers.IO) { Api(this@MainActivity, signed).day(appId) }
                            when (answer) {
                                is Answer.Ok -> {
                                    day = answer.value
                                    trouble = null
                                    Session.refreshGlances(this@MainActivity)
                                }
                                is Answer.Refused -> trouble = answer
                                Answer.Offline -> trouble = Answer.Offline
                                Answer.SignedOut -> Unit
                            }
                        }
                    }
                }
                LaunchedEffect(Unit) { Session.catchUp(this@MainActivity) }
                LaunchedEffect(signed, appId, news) {
                    reading?.cancel()
                    read()
                }
                LifecycleResumeEffect(signed, appId) {
                    read()
                    onPauseOrDispose { }
                }

                SwipeDismissableNavHost(nav, startDestination = "today") {
                    composable("today") {
                        when {
                            signed == null -> SignInScreen(onPhone = { openPhone(null) })
                            else -> TodayScreen(
                                day = day,
                                trouble = trouble,
                                reading = reading?.isActive == true,
                                onApps = { nav.navigate("apps") },
                                onOrder = { nav.navigate("order/${it.source}/${it.id}") },
                                onRefresh = read,
                                onPhone = { openPhone(null) },
                            )
                        }
                    }
                    composable("apps") {
                        AppsScreen(day?.apps.orEmpty(), day?.app?.id) {
                            Session.prefs(this@MainActivity).edit().putString("app", it.id).apply()
                            asked = null
                            appId = it.id
                            Session.refreshGlances(this@MainActivity)
                            nav.popBackStack()
                        }
                    }
                    composable("order/{source}/{id}") { entry ->
                        val source = entry.arguments?.getString("source").orEmpty()
                        val id = entry.arguments?.getString("id")?.toLongOrNull() ?: 0
                        val shop = day?.app?.id
                        var order by remember { mutableStateOf<Order?>(null) }
                        var wrong by remember { mutableStateOf<Answer<Nothing>?>(null) }
                        var moving by remember { mutableStateOf<String?>(null) }
                        val run = { action: Action?, minutes: Int? ->
                            if (signed != null && shop != null && moving == null) {
                                moving = action?.id ?: ""
                                scope.launch {
                                    val api = Api(this@MainActivity, signed)
                                    val answer = withContext(Dispatchers.IO) { if (action == null) api.order(shop, source, id) else api.move(shop, source, id, action.id, minutes) }
                                    moving = null
                                    when (answer) {
                                        is Answer.Ok -> {
                                            order = answer.value
                                            wrong = null
                                            if (action != null) read()
                                        }
                                        is Answer.Refused -> wrong = answer
                                        Answer.Offline -> wrong = Answer.Offline
                                        Answer.SignedOut -> nav.popBackStack("today", false)
                                    }
                                }
                            }
                        }
                        LaunchedEffect(news) { run(null, null) }
                        OrderScreen(
                            order = order,
                            trouble = wrong,
                            moving = moving,
                            onAction = { action, minutes -> run(action, minutes) },
                            onRetry = { run(null, null) },
                            onCall = { openPhone(Uri.fromParts("tel", it, null)) },
                            onPhone = { openPhone(null) },
                        )
                    }
                }
            }
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        intent.getStringExtra(EXTRA_APP)?.let { asked = it }
    }

    /** On the phone: its dialler with the number, or Yallapp Business. False when no phone answers. */
    private suspend fun openPhone(uri: Uri?): Boolean = runCatching {
        val intent = Intent(Intent.ACTION_VIEW, uri ?: Uri.parse("yallappbusiness://open")).addCategory(Intent.CATEGORY_BROWSABLE)
        RemoteActivityHelper(this).startRemoteActivity(intent).await()
    }.isSuccess

    companion object {
        const val EXTRA_APP = "app_id"
    }
}
