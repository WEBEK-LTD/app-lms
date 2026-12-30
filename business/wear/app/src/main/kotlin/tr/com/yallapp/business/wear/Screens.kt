package tr.com.yallapp.business.wear

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.platform.LocalResources
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDirection
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.wear.compose.foundation.lazy.TransformingLazyColumn
import androidx.wear.compose.foundation.lazy.items
import androidx.wear.compose.foundation.lazy.rememberTransformingLazyColumnState
import androidx.wear.compose.material3.AppScaffold
import androidx.wear.compose.material3.Button
import androidx.wear.compose.material3.ButtonDefaults
import androidx.wear.compose.material3.Card
import androidx.wear.compose.material3.CardDefaults
import androidx.wear.compose.material3.CircularProgressIndicator
import androidx.wear.compose.material3.ColorScheme
import androidx.wear.compose.material3.FilledTonalButton
import androidx.wear.compose.material3.Icon
import androidx.wear.compose.material3.ListHeader
import androidx.wear.compose.material3.MaterialTheme
import androidx.wear.compose.material3.ScreenScaffold
import androidx.wear.compose.material3.Text
import androidx.wear.compose.material3.lazy.rememberTransformationSpec
import androidx.wear.compose.material3.lazy.transformedHeight
import kotlinx.coroutines.launch
import java.time.Instant
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.Locale

/* 315 The watch's screens: Business's Midnight on a watch's black, Ember for what waits for you. */

private val Ivory = Color(0xFFF4EFE6)
private val Soft = Color(0xFFB9B6CC)
private val Ember = Color(0xFFFF7A47)
private val Midnight = Color(0xFF1B1A36)
private val Edge = Color(0xFF4A4870)

private val Colors = ColorScheme(
    primary = Ember,
    onPrimary = Color(0xFF0E0D24),
    primaryContainer = Color(0xFF3A1D14),
    onPrimaryContainer = Color(0xFFFFD9CB),
    secondary = Soft,
    onSecondary = Color(0xFF0E0D24),
    surfaceContainer = Midnight,
    surfaceContainerLow = Color(0xFF14132A),
    surfaceContainerHigh = Color(0xFF26244A),
    onSurface = Ivory,
    onSurfaceVariant = Soft,
    outline = Edge,
    background = Color.Black,
    onBackground = Ivory,
)

/** The theme, and the app's language and direction whatever the watch's. */
@Composable
fun WatchFrame(lang: String, content: @Composable () -> Unit) {
    val context = LocalContext.current
    val words = remember(lang) { Session.words(context, lang) }
    CompositionLocalProvider(
        LocalConfiguration provides words.resources.configuration,
        LocalResources provides words.resources,
        LocalLayoutDirection provides if (lang == "ar") LayoutDirection.Rtl else LayoutDirection.Ltr,
    ) {
        MaterialTheme(colorScheme = Colors) { AppScaffold { content() } }
    }
}

private val Clock: DateTimeFormatter = DateTimeFormatter.ofPattern("HH:mm", Locale.ROOT)
private fun clock(at: Instant): String = Clock.format(at.atZone(ZoneId.systemDefault()))

@Composable
fun SignInScreen(onPhone: suspend () -> Boolean) = Notice(stringResource(R.string.sign_in), R.drawable.ic_smartphone, onPhone = onPhone)

/** One thing to say, with what to do about it. */
@Composable
private fun Notice(text: String, icon: Int, onRetry: (() -> Unit)? = null, onPhone: (suspend () -> Boolean)? = null) {
    val list = rememberTransformingLazyColumnState()
    ScreenScaffold(list) { padding ->
        TransformingLazyColumn(state = list, contentPadding = padding, horizontalAlignment = Alignment.CenterHorizontally) {
            item { Icon(painterResource(icon), null, Modifier.padding(bottom = 8.dp).size(28.dp), tint = Ember) }
            item { Text(text, Modifier.fillMaxWidth().padding(bottom = 12.dp), textAlign = TextAlign.Center, style = MaterialTheme.typography.bodyMedium) }
            if (onRetry != null) item { WideButton(stringResource(R.string.retry), R.drawable.ic_refresh, onClick = onRetry) }
            if (onPhone != null) item { PhoneButton(R.string.open_phone, R.drawable.ic_smartphone, onPhone) }
        }
    }
}

@Composable
private fun WideButton(label: String, icon: Int?, modifier: Modifier = Modifier, strong: Boolean = false, busy: Boolean = false, onClick: () -> Unit) {
    val content: @Composable androidx.compose.foundation.layout.RowScope.() -> Unit = {
        Text(label, Modifier.fillMaxWidth(), textAlign = if (icon == null) TextAlign.Center else TextAlign.Start, maxLines = 2, overflow = TextOverflow.Ellipsis)
    }
    val mark: (@Composable androidx.compose.foundation.layout.BoxScope.() -> Unit)? = when {
        busy -> ({ CircularProgressIndicator(Modifier.size(22.dp), strokeWidth = 2.dp) })
        icon != null -> ({ Icon(painterResource(icon), null, Modifier.size(22.dp)) })
        else -> null
    }
    if (strong) Button(onClick, modifier.fillMaxWidth(), icon = mark, label = content) else FilledTonalButton(onClick, modifier.fillMaxWidth(), icon = mark, label = content)
}

/** Something that goes on on the phone: it says to look there, or that no phone is near. */
@Composable
private fun PhoneButton(label: Int, icon: Int, go: suspend () -> Boolean) {
    val scope = rememberCoroutineScope()
    var said by remember { mutableStateOf<Int?>(null) }
    WideButton(stringResource(said ?: label), icon) { scope.launch { said = if (go()) R.string.opened_phone else R.string.no_phone } }
}

@Composable
private fun trouble(answer: Answer<Nothing>): String = when {
    answer is Answer.Refused && answer.code == "contract_required" -> stringResource(R.string.contract)
    answer is Answer.Refused && answer.message.isNotBlank() -> answer.message
    else -> stringResource(R.string.offline)
}

@Composable
fun TodayScreen(
    day: Day?,
    trouble: Answer<Nothing>?,
    reading: Boolean,
    onApps: () -> Unit,
    onOrder: (Recent) -> Unit,
    onRefresh: () -> Unit,
    onPhone: suspend () -> Boolean,
) {
    // The server closed the door (the contract's week is over, the account stopped): it's all there is to see.
    if (trouble is Answer.Refused) return Notice(trouble(trouble), R.drawable.ic_description, onRetry = onRefresh, onPhone = onPhone)
    if (day == null) {
        if (trouble != null) return Notice(trouble(trouble), R.drawable.ic_cloud_off, onRetry = onRefresh)
        return Box(Modifier.fillMaxSize(), Alignment.Center) { CircularProgressIndicator() }
    }
    val app = day.app ?: return Notice(stringResource(R.string.no_orders), R.drawable.ic_storefront, onRetry = onRefresh, onPhone = onPhone)
    val list = rememberTransformingLazyColumnState()
    val spec = rememberTransformationSpec()
    ScreenScaffold(list) { padding ->
        TransformingLazyColumn(state = list, contentPadding = padding, verticalArrangement = Arrangement.spacedBy(6.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            item {
                Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(app.name, color = Soft, style = MaterialTheme.typography.titleSmall, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    Text(stringResource(R.string.sales_today), color = Soft, style = MaterialTheme.typography.bodySmall)
                    Text(day.sales?.text ?: "0", style = MaterialTheme.typography.displayMedium.copy(textDirection = TextDirection.Ltr, fontWeight = FontWeight.SemiBold), maxLines = 1, softWrap = false, overflow = TextOverflow.Ellipsis)
                    if (day.rates != null) Text(day.rates, color = Soft, style = MaterialTheme.typography.bodyExtraSmall, maxLines = 1)
                }
            }
            item {
                Row(Modifier.fillMaxWidth().padding(vertical = 4.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    Figure(stringResource(R.string.orders), day.orders, false, Modifier.weight(1f))
                    Figure(stringResource(R.string.waiting), day.waiting, day.waiting > 0, Modifier.weight(1f))
                }
            }
            if (day.week.any { it > 0 }) item { Week(day.week, day.weekTotal) }
            item { ListHeader { Text(stringResource(R.string.latest)) } }
            if (day.recent.isEmpty()) item { Text(stringResource(R.string.no_orders), color = Soft, style = MaterialTheme.typography.bodyMedium) }
            items(day.recent, key = { "${it.source}${it.id}" }) { row ->
                OrderCard(row, Modifier.transformedHeight(this, spec)) { onOrder(row) }
            }
            if (day.apps.size > 1) item { WideButton(stringResource(R.string.choose_app), R.drawable.ic_storefront, onClick = onApps) }
            item { WideButton(stringResource(R.string.refresh), R.drawable.ic_refresh, busy = reading, onClick = onRefresh) }
            item {
                val at = day.updated?.let(::clock)
                Text(
                    if (trouble != null) stringResource(R.string.offline_short) + at?.let { " · $it" }.orEmpty() else at?.let { stringResource(R.string.updated, it) }.orEmpty(),
                    color = Soft,
                    style = MaterialTheme.typography.bodyExtraSmall,
                )
            }
        }
    }
}

@Composable
private fun Figure(label: String, value: Int, strong: Boolean, modifier: Modifier) {
    Column(modifier.clip(RoundedCornerShape(18.dp)).background(if (strong) Color(0xFF3A1D14) else Midnight).padding(vertical = 8.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Text(digits(value), color = if (strong) Ember else Ivory, style = MaterialTheme.typography.titleLarge)
        Text(label, color = Soft, style = MaterialTheme.typography.bodySmall, maxLines = 1)
    }
}

/** The last 7 days' sales, today last; the bars grow once when they come in. */
@Composable
private fun Week(days: List<Long>, total: String?) {
    val grown = remember { Animatable(0f) }
    LaunchedEffect(Unit) { grown.animateTo(1f, tween(500, easing = FastOutSlowInEasing)) }
    val top = days.max().coerceAtLeast(1)
    Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(18.dp)).background(Midnight).padding(horizontal = 14.dp, vertical = 10.dp)) {
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
            Text(stringResource(R.string.last_days), color = Soft, style = MaterialTheme.typography.bodySmall)
            if (total != null) Text(total, style = MaterialTheme.typography.bodySmall.copy(textDirection = TextDirection.Ltr))
        }
        Spacer(Modifier.height(8.dp))
        Row(Modifier.fillMaxWidth().height(34.dp), horizontalArrangement = Arrangement.spacedBy(5.dp), verticalAlignment = Alignment.Bottom) {
            days.forEachIndexed { i, cents ->
                Box(Modifier.weight(1f).fillMaxHeight(((cents.toFloat() / top) * grown.value).coerceIn(0.06f, 1f)).clip(RoundedCornerShape(3.dp)).background(if (i == days.lastIndex) Ember else Edge))
            }
        }
    }
}

@Composable
private fun OrderCard(row: Recent, modifier: Modifier, onClick: () -> Unit) {
    val kind = when (row.source) {
        "website" -> R.string.website
        "food" -> R.string.food
        "market" -> R.string.market
        "delivery" -> R.string.delivery
        "ride" -> R.string.ride
        else -> null
    }
    Card(onClick, modifier.fillMaxWidth(), colors = CardDefaults.cardColors(containerColor = Midnight)) {
        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
            // The number keeps to its side; the total to the other, in Arabic too.
            Row(Modifier.weight(1f), verticalAlignment = Alignment.CenterVertically) {
                if (row.waiting) {
                    Box(Modifier.size(7.dp).clip(CircleShape).background(Ember))
                    Spacer(Modifier.width(6.dp))
                }
                Text(shownNumber(row.source, row.number), style = MaterialTheme.typography.titleSmall.copy(textDirection = TextDirection.Ltr), maxLines = 1, overflow = TextOverflow.Ellipsis)
            }
            Spacer(Modifier.width(6.dp))
            Text(row.total, style = MaterialTheme.typography.titleSmall.copy(textDirection = TextDirection.Ltr), maxLines = 1)
        }
        Text(listOfNotNull(row.customer, kind?.let { stringResource(it) }, row.status).joinToString(" · "), color = Soft, style = MaterialTheme.typography.bodySmall, maxLines = 2, overflow = TextOverflow.Ellipsis)
    }
}

@Composable
fun AppsScreen(apps: List<Shop>, chosen: String?, onChoose: (Shop) -> Unit) {
    val list = rememberTransformingLazyColumnState()
    ScreenScaffold(list) { padding ->
        TransformingLazyColumn(state = list, contentPadding = padding, verticalArrangement = Arrangement.spacedBy(4.dp)) {
            item { ListHeader { Text(stringResource(R.string.choose_app)) } }
            items(apps, key = { it.id }) { app -> WideButton(app.name, if (app.id == chosen) R.drawable.ic_check else R.drawable.ic_storefront, strong = app.id == chosen) { onChoose(app) } }
        }
    }
}

@Composable
fun OrderScreen(
    order: Order?,
    trouble: Answer<Nothing>?,
    moving: String?,
    onAction: (Action, Int?) -> Unit,
    onRetry: () -> Unit,
    onCall: suspend (String) -> Boolean,
    onPhone: suspend () -> Boolean,
) {
    if (order == null) {
        if (trouble != null && moving == null) return Notice(trouble(trouble), R.drawable.ic_cloud_off, onRetry = onRetry, onPhone = onPhone)
        return Box(Modifier.fillMaxSize(), Alignment.Center) { CircularProgressIndicator() }
    }
    // Accepting a food order asks how long it takes first.
    var asking by remember { mutableStateOf<Action?>(null) }
    val list = rememberTransformingLazyColumnState()
    ScreenScaffold(list) { padding ->
        TransformingLazyColumn(state = list, contentPadding = padding, verticalArrangement = Arrangement.spacedBy(6.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            item {
                Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
                    if (order.number != null) Text(shownNumber(order.source, order.number), color = Soft, style = MaterialTheme.typography.titleSmall.copy(textDirection = TextDirection.Ltr))
                    Text(order.total, style = MaterialTheme.typography.displaySmall.copy(textDirection = TextDirection.Ltr, fontWeight = FontWeight.SemiBold), maxLines = 1)
                    Text(listOfNotNull(order.status, order.payment).joinToString(" · "), color = Soft, style = MaterialTheme.typography.bodySmall, textAlign = TextAlign.Center)
                }
            }
            val ask = asking
            if (ask != null) {
                item { ListHeader { Text(stringResource(R.string.how_long)) } }
                items(ask.minutes, key = { it }) { minutes ->
                    WideButton(stringResource(R.string.minutes, digits(minutes)), null, strong = true) {
                        asking = null
                        onAction(ask, minutes)
                    }
                }
            } else {
                items(order.actions, key = { it.id }) { action ->
                    WideButton(action.label, R.drawable.ic_check, strong = action == order.actions.first(), busy = moving == action.id) {
                        if (action.minutes.isEmpty()) onAction(action, null) else asking = action
                    }
                }
                if (trouble != null) item { Text(trouble(trouble), color = Ember, style = MaterialTheme.typography.bodySmall, textAlign = TextAlign.Center) }
            }
            if (order.lines.isNotEmpty()) {
                item {
                    Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(18.dp)).background(Midnight).padding(horizontal = 14.dp, vertical = 10.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        for (line in order.lines) Column {
                            Row(Modifier.fillMaxWidth()) {
                                Text("${line.quantity} ×", color = Ember, style = MaterialTheme.typography.bodyMedium.copy(textDirection = TextDirection.Ltr))
                                Spacer(Modifier.width(6.dp))
                                Text(line.name, Modifier.weight(1f), style = MaterialTheme.typography.bodyMedium)
                            }
                            if (line.note != null) Text(line.note, color = Soft, style = MaterialTheme.typography.bodySmall)
                            if (line.total != null) Text(line.total, color = Soft, style = MaterialTheme.typography.bodySmall.copy(textDirection = TextDirection.Ltr))
                        }
                    }
                }
            }
            order.customer?.let { item { Fact(stringResource(R.string.customer), it) } }
            order.address?.let { item { Fact(stringResource(R.string.address), it) } }
            order.note?.let { item { Fact(stringResource(R.string.note), it) } }
            order.phone?.let { phone -> item { PhoneButton(R.string.call, R.drawable.ic_call) { onCall(phone) } } }
            item { PhoneButton(R.string.open_phone, R.drawable.ic_smartphone, onPhone) }
        }
    }
}

@Composable
private fun Fact(label: String, value: String) {
    Column(Modifier.fillMaxWidth().padding(horizontal = 14.dp)) {
        Text(label, color = Soft, style = MaterialTheme.typography.bodyExtraSmall)
        Text(value, style = MaterialTheme.typography.bodyMedium)
    }
}
