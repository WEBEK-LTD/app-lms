"""306 An order in full: its products, what is copied, and what goes on paper."""

S = [
# Copying a person of the order
("copyNumber", "Copy number", "نسخ الرقم", "Numarayı kopyala"),
("numberCopied", "Number copied", "تم نسخ الرقم", "Numara kopyalandı"),
("copyAll", "Copy all", "نسخ الكل", "Tümünü kopyala"),
("allCopied", "Name, number and address copied", "تم نسخ الاسم والرقم والعنوان", "Ad, numara ve adres kopyalandı"),
# Paper: the order, or its gift card
("printOrder", "Print the order", "طباعة الطلب", "Siparişi yazdır"),
("printCard", "Print the gift card", "طباعة بطاقة الهدية", "Hediye kartını yazdır"),
("chooseCard", "Choose the card", "اختر البطاقة", "Kartı seçin"),
("cardOccasions", "The occasion", "المناسبة", "Özel gün"),
("printThisCard", "Print this card", "طباعة هذه البطاقة", "Bu kartı yazdır"),
("printUnavailable", "This phone can't print right now.", "لا يمكن الطباعة من هذا الهاتف الآن.", "Bu telefon şu anda yazdıramıyor."),
# A line's product
("openProduct", "Open the product", "فتح المنتج", "Ürünü aç"),
("showEverything", "Show everything", "عرض كل التفاصيل", "Tümünü göster"),
("showLess", "Show less", "عرض أقل", "Daha az göster"),
# The gift card's message
("copyCard", "Copy the message", "نسخ الرسالة", "Mesajı kopyala"),
("cardCopied", "The message was copied", "تم نسخ الرسالة", "Mesaj kopyalandı"),
("orderTextCard", "Gift card message: {message}", "رسالة بطاقة الهدية: {message}", "Hediye kartı mesajı: {message}"),
]
