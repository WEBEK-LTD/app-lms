"""315 Orders, shipments, rides, bookings and the rest of what comes in, whole on the phone (beside strings_p315)."""

S = [
("moreNotLoaded", "The other details didn't load. Try again", "لم تُحمّل بقية التفاصيل. أعد المحاولة", "Diğer ayrıntılar yüklenmedi. Tekrar deneyin"),
("waybillField", "Waybill (number or link)", "بوليصة الشحن (رقم أو رابط)", "İrsaliye (numara veya bağlantı)"),
("openWaybill", "Open the waybill", "فتح بوليصة الشحن", "İrsaliyeyi aç"),
("waybillLine", "Waybill: {waybill}", "بوليصة الشحن: {waybill}", "İrsaliye: {waybill}"),
("paymentOverdue", "Not paid for more than a day", "لم يُدفع منذ أكثر من يوم", "Bir günden uzun süredir ödenmedi"),
("refundOutsideText", "Paid outside the app ({method}). Give the money back yourself, then note it here.", "دُفع خارج التطبيق ({method}). أعد المبلغ بنفسك ثم سجّله هنا.", "Uygulama dışında ödendi ({method}). Parayı kendiniz iade edin, sonra buraya kaydedin."),
("refundThrough", "Send it back through {provider}", "إعادته عبر {provider}", "{provider} üzerinden iade et"),
("refundInPanel", "I already refunded it in {provider}", "أعدته بالفعل من {provider}", "{provider} panelinden zaten iade ettim"),
("whyOptional", "Why (optional)", "السبب (اختياري)", "Neden (isteğe bağlı)"),
("whyCustomerSees", "The customer sees it.", "يظهر للعميل.", "Müşteri bunu görür."),
("openCourierJob", "The courier's delivery", "توصيلة المندوب", "Kuryenin teslimatı"),
("shipOnTheWay", "On the way", "في الطريق", "Yolda"),
("shipBackToWaiting", "Back to waiting", "إعادة إلى الانتظار", "Beklemeye al"),
("deliveredByApp", "Delivered by your couriers", "التوصيل عبر مندوبيك", "Kuryeleriniz teslim eder"),
("deliveredByPlace", "Delivered by the place itself", "التوصيل من المتجر نفسه", "İşletme kendisi teslim eder"),
("decisionTitle", "The decision", "القرار", "Karar"),
("whoPaysForIt", "Who pays for it", "من يتحمّل المبلغ", "Bedelini kim öder"),
("thePlace", "The place", "المتجر", "İşletme"),
("shareWithPlace", "Show the place your note", "إظهار ملاحظتك للمتجر", "Notunuzu işletmeye göster"),
("openTheOrder", "Open the order", "فتح الطلب", "Siparişi aç"),
("freezesBetween", "Freezes on {from}, back on {back}", "يتجمّد في {from} ويعود في {back}", "{from} tarihinde dondurulur, {back} tarihinde döner"),
("memberFrom", "from {date}", "من {date}", "{date} tarihinden"),
("schoolAnswer", "Your answer", "ردّك", "Yanıtınız"),
("reportPeriod", "Period", "الفترة", "Dönem"),
("refuseNeedsNote", "Write why you refuse it.", "اكتب سبب الرفض.", "Neden reddettiğinizi yazın."),
("noteNeededRefuse", "Needed only when you refuse", "مطلوبة عند الرفض فقط", "Yalnızca reddederken gerekir"),
("roleTeacher", "Teacher", "معلّم", "Öğretmen"),
]

# (key, the plural's argument, en, ar, tr)
P = [
("daysInAll", "count",
 "{count, plural, =1{1 day} other{{count} days}}",
 "{count, plural, =1{يوم واحد} =2{يومان} few{{count} أيام} many{{count} يومًا} other{{count} يوم}}",
 "{count, plural, other{{count} gün}}"),
]
