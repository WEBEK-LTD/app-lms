// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Spanish Castilian (`es`).
class AppLocalizationsEs extends AppLocalizations {
  AppLocalizationsEs([String locale = 'es']) : super(locale);

  @override
  String get languageName => 'Español';

  @override
  String get tabHome => 'Inicio';

  @override
  String get tabCourses => 'Cursos';

  @override
  String get tabMyCourses => 'Mis cursos';

  @override
  String get tabAccount => 'Cuenta';

  @override
  String get tabShop => 'Tienda';

  @override
  String get tabCart => 'Carrito';

  @override
  String get tabBook => 'Reservar';

  @override
  String get tabAppointments => 'Citas';

  @override
  String get tabFavorites => 'Favoritos';

  @override
  String get tabMessages => 'Mensajes';

  @override
  String get loadingPage => 'Cargando página';

  @override
  String get pageEmptyTitle => 'Aún no hay nada aquí';

  @override
  String get playVideo => 'Reproducir video';

  @override
  String get savedItem => 'Guardado';

  @override
  String itemCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count artículos',
      one: '$count artículo',
    );
    return '$_temp0';
  }

  @override
  String get searchListingsHint => 'Lugar o referencia';

  @override
  String get filters => 'Filtros';

  @override
  String filtersActive(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Filtros, $count activos',
      one: 'Filtros, $count activo',
    );
    return '$_temp0';
  }

  @override
  String sortBy(String order) {
    return 'Orden: $order';
  }

  @override
  String get sortNewest => 'Más recientes';

  @override
  String get sortPriceLowHigh => 'Precio: de menor a mayor';

  @override
  String get sortPriceHighLow => 'Precio: de mayor a menor';

  @override
  String get sortLargest => 'Más grandes primero';

  @override
  String get filterAll => 'Todo';

  @override
  String get filterAny => 'Cualquiera';

  @override
  String get forSale => 'En venta';

  @override
  String get forRent => 'En alquiler';

  @override
  String get featured => 'Destacado';

  @override
  String get negotiable => 'Negociable';

  @override
  String pricePerMonth(String price) {
    return '$price / mes';
  }

  @override
  String pricePerYear(String price) {
    return '$price / año';
  }

  @override
  String areaSquareMetres(String area) {
    return '$area m²';
  }

  @override
  String areaSquareFeet(String area) {
    return '$area ft²';
  }

  @override
  String bedroomsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count dormitorios',
      one: '$count dormitorio',
    );
    return '$_temp0';
  }

  @override
  String bathroomsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count baños',
      one: '$count baño',
    );
    return '$_temp0';
  }

  @override
  String get loadingListings => 'Cargando anuncios';

  @override
  String get loadingMoreListings => 'Cargando más anuncios';

  @override
  String get noListingsTitle => 'No se encontraron anuncios';

  @override
  String get noListingsMessage => 'Prueba con otras palabras o menos filtros.';

  @override
  String get propertyType => 'Tipo de propiedad';

  @override
  String get city => 'Ciudad';

  @override
  String get district => 'Barrio';

  @override
  String get priceRange => 'Precio';

  @override
  String get areaRange => 'Superficie';

  @override
  String get bedrooms => 'Dormitorios';

  @override
  String get bathrooms => 'Baños';

  @override
  String get minimum => 'Mín.';

  @override
  String get maximum => 'Máx.';

  @override
  String get reset => 'Restablecer';

  @override
  String get showResults => 'Ver resultados';

  @override
  String get loadingListing => 'Cargando anuncio';

  @override
  String listingReference(String reference) {
    return 'Ref. $reference';
  }

  @override
  String get keyFacts => 'Datos clave';

  @override
  String get factArea => 'Superficie';

  @override
  String get factFloor => 'Piso';

  @override
  String get factYearBuilt => 'Año de construcción';

  @override
  String get factFurnished => 'Amueblado';

  @override
  String get yes => 'Sí';

  @override
  String get no => 'No';

  @override
  String get features => 'Características';

  @override
  String get description => 'Descripción';

  @override
  String get watchVideo => 'Ver el video';

  @override
  String get location => 'Ubicación';

  @override
  String get openInMaps => 'Abrir en mapas';

  @override
  String get contactOffice => 'Contactar a la agencia';

  @override
  String get call => 'Llamar';

  @override
  String get whatsapp => 'WhatsApp';

  @override
  String get email => 'Correo';

  @override
  String get similarListings => 'Anuncios similares';

  @override
  String get messageOffice => 'Escribir a la agencia';

  @override
  String inquiryTemplate(String title) {
    return 'Hola, me interesa “$title”. ¿Sigue disponible?';
  }

  @override
  String get writeMessage => 'Escribe un mensaje';

  @override
  String get send => 'Enviar';

  @override
  String photoOf(int index, int total) {
    return 'Foto $index de $total';
  }

  @override
  String get saveToFavorites => 'Guardar en favoritos';

  @override
  String get removeFromFavorites => 'Quitar de favoritos';

  @override
  String get loadingFavorites => 'Cargando favoritos';

  @override
  String get noFavoritesTitle => 'Aún no tienes favoritos';

  @override
  String get noFavoritesMessage =>
      'Toca el corazón de un anuncio para guardarlo aquí.';

  @override
  String get browseListings => 'Ver anuncios';

  @override
  String get favoritesSignInTitle => 'Guarda las propiedades que te gustan';

  @override
  String get favoritesSignInMessage =>
      'Inicia sesión para tener tus favoritos en todos tus dispositivos.';

  @override
  String get messagesSignInTitle => 'Habla con la agencia';

  @override
  String get messagesSignInMessage =>
      'Inicia sesión para escribir a la agencia sobre un anuncio.';

  @override
  String get signIn => 'Iniciar sesión';

  @override
  String get loadingMessages => 'Cargando mensajes';

  @override
  String get noMessagesTitle => 'Aún no hay mensajes';

  @override
  String get noMessagesMessage =>
      'Las preguntas que envíes sobre un anuncio aparecerán aquí.';

  @override
  String unreadMessages(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count mensajes sin leer',
      one: '$count mensaje sin leer',
    );
    return '$_temp0';
  }

  @override
  String messageFromYou(String text) {
    return 'Tú: $text';
  }

  @override
  String messageFromOffice(String text) {
    return 'Agencia: $text';
  }

  @override
  String get conversationClosed => 'Esta conversación está cerrada.';

  @override
  String get progress => 'Progreso';

  @override
  String get seeAll => 'Ver todo';

  @override
  String get loading => 'Cargando';

  @override
  String get offlineTitle => 'Estás sin conexión';

  @override
  String get errorTitle => 'Algo salió mal';

  @override
  String get tryAgain => 'Reintentar';

  @override
  String get cancel => 'Cancelar';

  @override
  String durationMinutes(int minutes) {
    return '$minutes min';
  }

  @override
  String durationHours(int hours) {
    return '$hours h';
  }

  @override
  String durationHoursMinutes(int hours, int minutes) {
    return '$hours h $minutes min';
  }

  @override
  String get back => 'Atrás';

  @override
  String tabPosition(String label, int index, int count) {
    return '$label, pestaña $index de $count';
  }

  @override
  String get mainNavigation => 'Navegación principal';

  @override
  String get sideMenuOpen => 'Abrir el menú';

  @override
  String tabWithCount(String label, int count) {
    return '$label, $count';
  }

  @override
  String get maintenanceTitle => 'Volvemos enseguida';

  @override
  String maintenanceMessage(String name) {
    return 'Estamos actualizando $name. Vuelve a intentarlo en un rato.';
  }

  @override
  String get updateRequiredTitle => 'Actualización necesaria';

  @override
  String updateRequiredMessage(String name) {
    return 'Hay una nueva versión de $name. Actualiza la app para seguir aprendiendo.';
  }

  @override
  String updateRequiredMessageApp(String name) {
    return 'Hay una nueva versión de $name. Actualiza la app para seguir usándola.';
  }

  @override
  String get updateNow => 'Actualizar ahora';

  @override
  String get updateRecommendedTitle => 'Hay una nueva versión lista';

  @override
  String updateRecommendedMessage(String name) {
    return 'Hay una versión más reciente de $name en la tienda. Actualiza ahora o sigue y actualiza más tarde.';
  }

  @override
  String appPausedTitle(String name) {
    return '$name está en pausa';
  }

  @override
  String appPausedMessage(String name) {
    return 'El propietario de $name puede volver a activarla. Contáctalo para saber más o inténtalo más tarde.';
  }

  @override
  String get trialEndedTitle => 'La prueba gratuita ha terminado';

  @override
  String trialEndedMessage(String name) {
    return '$name volverá a funcionar en cuanto su propietario elija un plan y lo pague.';
  }

  @override
  String get trialEndedChoose => 'Elegir un plan';

  @override
  String contactOwner(String name) {
    return 'Contactar a $name';
  }

  @override
  String membersClosedTitle(String name) {
    return '$name no admite nuevos miembros por ahora';
  }

  @override
  String membersClosedMessage(String name) {
    return 'Contacta a $name para preguntar cómo unirte. Si ya tienes cuenta, inicia sesión con el número que usaste antes.';
  }

  @override
  String get connectionTitle => 'No pudimos conectarnos';

  @override
  String get done => 'Listo';

  @override
  String get close => 'Cerrar';

  @override
  String get videoQualityAuto => 'Automático';

  @override
  String get errorTimeout =>
      'La conexión tardó demasiado. Revisa tu internet e inténtalo de nuevo.';

  @override
  String get errorCancelled => 'La solicitud se canceló.';

  @override
  String get errorNetwork =>
      'No pudimos conectarnos. Revisa tu internet e inténtalo de nuevo.';

  @override
  String get error401 => 'Tu sesión ha terminado. Vuelve a iniciar sesión.';

  @override
  String get error403 => 'No tienes acceso a esto.';

  @override
  String get error404 => 'No encontramos lo que buscabas.';

  @override
  String get error429 =>
      'Demasiados intentos. Espera un momento y vuelve a intentarlo.';

  @override
  String get error503 =>
      'La app no está disponible en este momento. Inténtalo más tarde.';

  @override
  String get errorGeneric => 'Algo salió mal. Inténtalo de nuevo.';

  @override
  String get errorInvalidResponse =>
      'La app recibió una respuesta que no pudo leer.';

  @override
  String get errorPurchaseNotAllowed =>
      'Este curso aún no está disponible en tu cuenta.';

  @override
  String get free => 'Gratis';

  @override
  String get questionSingleChoice => 'Opción única';

  @override
  String get questionMultipleChoice => 'Opción múltiple';

  @override
  String get questionTrueFalse => 'Verdadero o falso';

  @override
  String get questionShortAnswer => 'Respuesta corta';

  @override
  String get questionOpenEnded => 'Respuesta abierta';

  @override
  String get questionFillInBlank => 'Completar espacios';

  @override
  String get questionOrdering => 'Ordenar';

  @override
  String get questionMatching => 'Relacionar';

  @override
  String get questionImageAnswer => 'Respuesta con imagen';

  @override
  String get questionOther => 'Pregunta';

  @override
  String get attemptPassed => 'Aprobado';

  @override
  String get attemptFailed => 'No aprobado';

  @override
  String get attemptPendingReview => 'Pendiente de revisión';

  @override
  String countryName(String code) {
    String _temp0 = intl.Intl.selectLogic(code, {
      'AF': 'Afganistán',
      'AL': 'Albania',
      'DZ': 'Argelia',
      'AR': 'Argentina',
      'AU': 'Australia',
      'AT': 'Austria',
      'AZ': 'Azerbaiyán',
      'BH': 'Baréin',
      'BD': 'Bangladés',
      'BE': 'Bélgica',
      'BA': 'Bosnia y Herzegovina',
      'BR': 'Brasil',
      'BG': 'Bulgaria',
      'CA': 'Canadá',
      'CN': 'China',
      'HR': 'Croacia',
      'CY': 'Chipre',
      'CZ': 'Chequia',
      'DK': 'Dinamarca',
      'EG': 'Egipto',
      'FI': 'Finlandia',
      'FR': 'Francia',
      'GE': 'Georgia',
      'DE': 'Alemania',
      'GR': 'Grecia',
      'HU': 'Hungría',
      'IN': 'India',
      'ID': 'Indonesia',
      'IR': 'Irán',
      'IQ': 'Irak',
      'IE': 'Irlanda',
      'IT': 'Italia',
      'JP': 'Japón',
      'JO': 'Jordania',
      'KZ': 'Kazajistán',
      'KE': 'Kenia',
      'XK': 'Kosovo',
      'KW': 'Kuwait',
      'KG': 'Kirguistán',
      'LB': 'Líbano',
      'LY': 'Libia',
      'MY': 'Malasia',
      'MX': 'México',
      'MA': 'Marruecos',
      'NL': 'Países Bajos',
      'NZ': 'Nueva Zelanda',
      'NG': 'Nigeria',
      'MK': 'Macedonia del Norte',
      'NO': 'Noruega',
      'OM': 'Omán',
      'PK': 'Pakistán',
      'PS': 'Palestina',
      'PH': 'Filipinas',
      'PL': 'Polonia',
      'PT': 'Portugal',
      'QA': 'Catar',
      'RO': 'Rumanía',
      'RU': 'Rusia',
      'SA': 'Arabia Saudita',
      'RS': 'Serbia',
      'SG': 'Singapur',
      'SO': 'Somalia',
      'ZA': 'Sudáfrica',
      'KR': 'Corea del Sur',
      'ES': 'España',
      'SD': 'Sudán',
      'SE': 'Suecia',
      'CH': 'Suiza',
      'SY': 'Siria',
      'TN': 'Túnez',
      'TR': 'Turquía',
      'TM': 'Turkmenistán',
      'UA': 'Ucrania',
      'AE': 'Emiratos Árabes Unidos',
      'GB': 'Reino Unido',
      'US': 'Estados Unidos',
      'UZ': 'Uzbekistán',
      'YE': 'Yemen',
      'other': '$code',
    });
    return '$_temp0';
  }

  @override
  String get pageNotFound => 'Esta página no existe';

  @override
  String get goHome => 'Ir al inicio';

  @override
  String get profileSaved => 'Perfil guardado';

  @override
  String get editProfile => 'Editar perfil';

  @override
  String get save => 'Guardar';

  @override
  String get fullName => 'Nombre completo';

  @override
  String get enterName => 'Escribe tu nombre.';

  @override
  String get emailOptional => 'Correo (opcional)';

  @override
  String get enterValidEmail => 'Escribe un correo válido.';

  @override
  String get enterEmail => 'Escribe tu correo.';

  @override
  String get enterCity => 'Escribe tu ciudad.';

  @override
  String get cityOptional => 'Ciudad (opcional)';

  @override
  String get mobileNumber => 'Número de teléfono';

  @override
  String get mobileNumberLocked =>
      'Inicias sesión con tu número de teléfono, así que no se puede cambiar aquí.';

  @override
  String signOutDeviceTitle(String device) {
    return '¿Cerrar sesión en $device?';
  }

  @override
  String get signOutDeviceMessage =>
      'Ese dispositivo necesitará un código de verificación para volver a iniciar sesión.';

  @override
  String get signOut => 'Cerrar sesión';

  @override
  String signOutDevice(String device) {
    return 'Cerrar sesión en $device';
  }

  @override
  String get registeredDevices => 'Dispositivos registrados';

  @override
  String deviceLimit(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Puedes usar $count dispositivos con esta cuenta.',
      one: 'Puedes usar $count dispositivo con esta cuenta.',
    );
    return '$_temp0';
  }

  @override
  String get deviceNoLimit =>
      'Puedes usar esta cuenta en todos los dispositivos que quieras.';

  @override
  String devicesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count dispositivos',
      one: '$count dispositivo',
    );
    return '$_temp0';
  }

  @override
  String thisDevice(String device) {
    return '$device (este dispositivo)';
  }

  @override
  String lastUsed(String date) {
    return 'Último uso: $date';
  }

  @override
  String get myCertificates => 'Mis certificados';

  @override
  String get noCertificatesTitle => 'Aún no tienes certificados';

  @override
  String get noCertificatesMessage =>
      'Completa un curso para obtener su certificado.';

  @override
  String get noQuizResultsTitle => 'Aún no hay resultados de cuestionarios';

  @override
  String get noQuizResultsMessage =>
      'Aquí aparecerán tus puntuaciones de los cuestionarios.';

  @override
  String get quizResults => 'Resultados de cuestionarios';

  @override
  String get justNow => 'Ahora mismo';

  @override
  String minutesAgo(int minutes) {
    return 'Hace $minutes min';
  }

  @override
  String hoursAgo(int hours) {
    return 'Hace $hours h';
  }

  @override
  String get yesterday => 'Ayer';

  @override
  String daysAgo(int days) {
    return 'Hace $days días';
  }

  @override
  String get noNotificationsTitle => 'Aún no hay notificaciones';

  @override
  String get noNotificationsMessage =>
      'Aquí aparecerán las nuevas lecciones, los anuncios y las respuestas a tus preguntas.';

  @override
  String get noNotificationsMessageStore =>
      'Aquí aparecerán las novedades de tus pedidos, las ofertas y las noticias de la tienda.';

  @override
  String get noNotificationsMessageFlowers =>
      'Aquí aparecerán las novedades de tus pedidos y su entrega, las ofertas y las noticias de la tienda.';

  @override
  String get noNotificationsMessageFood =>
      'Aquí aparecerán las novedades de tus pedidos, las ofertas y las noticias.';

  @override
  String get noNotificationsMessageBookings =>
      'Aquí aparecerán las confirmaciones de reserva, los recordatorios y las noticias.';

  @override
  String get noNotificationsMessageListings =>
      'Aquí aparecerán las respuestas a tus consultas, los nuevos anuncios y las noticias.';

  @override
  String get noNotificationsMessageNews =>
      'Aquí aparecerán las noticias de última hora y los artículos nuevos.';

  @override
  String get noNotificationsMessageEvents =>
      'Aquí aparecerán las novedades de tus entradas, los recordatorios de eventos y las noticias.';

  @override
  String get noNotificationsMessageDonations =>
      'Aquí aparecerán las novedades de las campañas y las noticias.';

  @override
  String get noNotificationsMessageDelivery =>
      'Aquí aparecerán las novedades de tus envíos y las noticias.';

  @override
  String get noNotificationsMessageRides =>
      'Aquí aparecerán las novedades de tus viajes, las ofertas y las noticias.';

  @override
  String get noNotificationsMessageTravel =>
      'Aquí aparecerán las novedades de tus reservas y viajes, las ofertas y las noticias.';

  @override
  String get noNotificationsMessageSchool =>
      'Aquí aparecerán los anuncios, las tareas, las notas y los mensajes de la escuela.';

  @override
  String get notifications => 'Notificaciones';

  @override
  String get unread => 'Sin leer';

  @override
  String get noOrdersTitle => 'Aún no tienes pedidos';

  @override
  String get noOrdersMessage => 'Aquí aparecerán tus compras.';

  @override
  String get myOrders => 'Mis pedidos';

  @override
  String orderNumber(String number) {
    return 'Pedido n.º $number';
  }

  @override
  String lineQuantity(String name, int quantity) {
    return '$name × $quantity';
  }

  @override
  String get logOutTitle => '¿Cerrar sesión?';

  @override
  String get logOutMessage =>
      'Necesitarás un código de verificación para volver a iniciar sesión.';

  @override
  String get logOut => 'Cerrar sesión';

  @override
  String get edit => 'Editar';

  @override
  String get giftStepFrom => 'De';

  @override
  String get giftStepFor => 'Para';

  @override
  String get giftStepWhen => 'Cuándo';

  @override
  String get giftStepMessage => 'Mensaje';

  @override
  String get giftStepPay => 'Pagar';

  @override
  String get giftCard => 'La tarjeta';

  @override
  String get giftTo => 'Para';

  @override
  String get giftFrom => 'De';

  @override
  String get giftSomeone => 'Alguien que te quiere';

  @override
  String get giftArrives => 'Llega';

  @override
  String get shopping => 'Compras';

  @override
  String get learning => 'Aprendizaje';

  @override
  String get wishlist => 'Favoritos';

  @override
  String get accountAndApp => 'Cuenta y app';

  @override
  String get settings => 'Configuración';

  @override
  String get helpAndSupport => 'Ayuda y soporte';

  @override
  String get privacyPolicy => 'Política de privacidad';

  @override
  String get termsAndConditions => 'Términos y condiciones';

  @override
  String get deleteAccountTitle => '¿Eliminar tu cuenta?';

  @override
  String get deleteAccountMessage =>
      'Se eliminarán tu cuenta, tu progreso y tus inscripciones, y se cerrará la sesión en todos los dispositivos. No se puede deshacer.';

  @override
  String get deleteAccountMessageApp =>
      'Se eliminarán tu cuenta y sus datos, y se cerrará la sesión en todos los dispositivos. No se puede deshacer.';

  @override
  String get deleteAccount => 'Eliminar cuenta';

  @override
  String get accountDeleted => 'Tu cuenta se eliminó.';

  @override
  String get display => 'Pantalla';

  @override
  String get appearance => 'Apariencia';

  @override
  String get themeSystem => 'Sistema';

  @override
  String get themeLight => 'Claro';

  @override
  String get themeDark => 'Oscuro';

  @override
  String get video => 'Video';

  @override
  String get defaultQuality => 'Calidad predeterminada';

  @override
  String get playbackSpeed => 'Velocidad de reproducción';

  @override
  String get autoplayNext => 'Reproducir la siguiente lección automáticamente';

  @override
  String get newsAndOffers => 'Novedades y ofertas';

  @override
  String get notifyNewLessons => 'Nuevas lecciones en mis cursos';

  @override
  String get notifyAnnouncements => 'Anuncios del instructor';

  @override
  String get notifyDailyReminder => 'Recordatorio diario de estudio';

  @override
  String get security => 'Seguridad';

  @override
  String devicesUsed(int used, int limit) {
    return '$used de $limit';
  }

  @override
  String version(String version) {
    return 'Versión $version';
  }

  @override
  String get language => 'Idioma';

  @override
  String get notNow => 'Ahora no';

  @override
  String get welcome => 'Te damos la bienvenida';

  @override
  String get signInIntro =>
      'Inicia sesión con tu número de teléfono y te enviaremos un código de verificación.';

  @override
  String chooseCountryCode(String code) {
    return 'Código de país $code. Elegir código de país';
  }

  @override
  String get sendCode => 'Enviar código';

  @override
  String get signInNewHere =>
      '¿Primera vez aquí? Tras verificar tu número te pediremos tu nombre y crearemos tu cuenta.';

  @override
  String signInRegisteredOnly(String site) {
    return 'Usa el número de teléfono registrado en $site.';
  }

  @override
  String tooManyAttemptsSeconds(int seconds) {
    return 'Demasiados intentos. Vuelve a intentarlo en $seconds segundos.';
  }

  @override
  String logoOf(String name) {
    return 'Logo de $name';
  }

  @override
  String legalAgreeBoth(String terms, String privacy) {
    return 'Al continuar, aceptas los $terms y la $privacy';
  }

  @override
  String legalAgreeOne(String document) {
    return 'Al continuar, aceptas $document';
  }

  @override
  String get searchCountry => 'Buscar país o código';

  @override
  String useCode(String code) {
    return 'Usar $code';
  }

  @override
  String get codeExpired => 'Este código ha caducado. Pide uno nuevo.';

  @override
  String get noAccountForNumber =>
      'No hay ninguna cuenta con este número. Contacta a la academia.';

  @override
  String get noAccountForNumberApp =>
      'No hay ninguna cuenta con este número. Contáctanos.';

  @override
  String get noAccountForNumberSchool =>
      'No hay ninguna cuenta con este número. Contacta a la escuela.';

  @override
  String get newCodeSent => 'Te enviamos un código nuevo.';

  @override
  String get enterCode => 'Escribe el código de verificación';

  @override
  String codeSentTo(String number) {
    return 'Enviamos un código a $number';
  }

  @override
  String get changeNumber => 'Cambiar número';

  @override
  String get signInWithPhone => 'Teléfono';

  @override
  String get signInWithEmail => 'Correo';

  @override
  String get signInMethodLabel => 'Iniciar sesión con';

  @override
  String get emailAddress => 'Correo electrónico';

  @override
  String get password => 'Contraseña';

  @override
  String get forgotPassword => '¿Olvidaste tu contraseña?';

  @override
  String get signInIntroEmail =>
      'Inicia sesión con tu correo y te enviaremos un código de verificación.';

  @override
  String get signInIntroPassword =>
      'Inicia sesión con el correo y la contraseña de tu cuenta.';

  @override
  String get signInNewHereEmail =>
      '¿Primera vez aquí? Tras la verificación te pediremos tu nombre y crearemos tu cuenta con este correo.';

  @override
  String signInPasswordAccountsOnly(String site) {
    return 'Usa el correo y la contraseña de tu cuenta en $site.';
  }

  @override
  String get changeEmail => 'Cambiar correo';

  @override
  String get noAccountForEmail => 'No hay ninguna cuenta con este correo.';

  @override
  String get invalidEmail => 'Escribe un correo válido.';

  @override
  String resendCodeIn(String time) {
    return 'Podrás pedir un código nuevo en $time';
  }

  @override
  String get sending => 'Enviando…';

  @override
  String get sendNewCode => 'Enviar un código nuevo';

  @override
  String get verifyAndSignIn => 'Verificar e iniciar sesión';

  @override
  String codeFieldLabel(int length) {
    return 'Código de verificación, $length dígitos';
  }

  @override
  String get createYourAccount => 'Crea tu cuenta';

  @override
  String signupIntro(String site) {
    return 'Tu número está verificado. Dinos tu nombre para terminar de unirte a $site.';
  }

  @override
  String get createAccount => 'Crear cuenta';

  @override
  String get loadingHome => 'Cargando inicio';

  @override
  String get goodMorning => 'Buenos días';

  @override
  String get goodAfternoon => 'Buenas tardes';

  @override
  String get goodEvening => 'Buenas noches';

  @override
  String get continueLearning => 'Sigue aprendiendo';

  @override
  String get categories => 'Categorías';

  @override
  String get featuredCourses => 'Cursos destacados';

  @override
  String get latestCourses => 'Cursos recientes';

  @override
  String notificationsUnread(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Notificaciones, $count sin leer',
      one: 'Notificaciones, $count sin leer',
    );
    return '$_temp0';
  }

  @override
  String get announcement => 'Anuncio';

  @override
  String get searchForCourse => 'Buscar un curso';

  @override
  String get welcomeBack => 'Hola de nuevo,';

  @override
  String get whatToLearn => '¿Qué quieres aprender?';

  @override
  String get forYou => 'Para ti';

  @override
  String get newCourses => 'Nuevo';

  @override
  String get learn => 'Aprender';

  @override
  String get searchCourses => 'Buscar cursos';

  @override
  String get newCoursesShowHere => 'Aquí aparecerán los cursos nuevos.';

  @override
  String get noCoursesYet => 'Aún no hay cursos';

  @override
  String courseCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count cursos',
      one: '$count curso',
    );
    return '$_temp0';
  }

  @override
  String lessonCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count lecciones',
      one: '$count lección',
    );
    return '$_temp0';
  }

  @override
  String questionCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count preguntas',
      one: '$count pregunta',
    );
    return '$_temp0';
  }

  @override
  String answerCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count respuestas',
      one: '$count respuesta',
    );
    return '$_temp0';
  }

  @override
  String ratingCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count calificaciones',
      one: '$count calificación',
    );
    return '$_temp0';
  }

  @override
  String reviewCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count reseñas',
      one: '$count reseña',
    );
    return '$_temp0';
  }

  @override
  String starCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count estrellas',
      one: '$count estrella',
    );
    return '$_temp0';
  }

  @override
  String get enrolled => 'Inscripción confirmada';

  @override
  String ratedOutOf5(String rating) {
    return 'Calificación: $rating de 5';
  }

  @override
  String continueCourseLabel(String title, int percent) {
    return 'Continuar $title, $percent % completado';
  }

  @override
  String continueCourseNextLabel(String title, int percent, String next) {
    return 'Continuar $title, $percent % completado, siguiente: $next';
  }

  @override
  String lessonsDone(int done, int total) {
    return '$done de $total lecciones';
  }

  @override
  String get continueAction => 'Continuar';

  @override
  String get sortPopular => 'Populares';

  @override
  String get sortAtoZ => 'De la A a la Z';

  @override
  String get allCourses => 'Todos los cursos';

  @override
  String get searchCoursesHint => 'Nombre del curso o del instructor';

  @override
  String get filtersAndSorting => 'Filtros y orden';

  @override
  String get paid => 'De pago';

  @override
  String removeFilter(String name) {
    return '$name  ×';
  }

  @override
  String get noCoursesFound => 'No se encontraron cursos';

  @override
  String get noCoursesFoundFiltered =>
      'Prueba otra búsqueda o borra los filtros.';

  @override
  String get noCoursesPublished =>
      'Los cursos aparecerán aquí cuando se publiquen.';

  @override
  String get clearFilters => 'Borrar filtros';

  @override
  String get loadMoreFailed => 'No se pudo cargar más. Reintentar';

  @override
  String get loadingMoreCourses => 'Cargando más cursos';

  @override
  String get sortByTitle => 'Ordenar por';

  @override
  String get category => 'Categoría';

  @override
  String get categoriesFailed => 'No se pudieron cargar las categorías.';

  @override
  String get showCourses => 'Ver cursos';

  @override
  String get enrollToOpen =>
      'Inscríbete en este curso para abrir este elemento.';

  @override
  String get assignmentsOnWebsite =>
      'Por ahora, las tareas y las clases en directo están en el sitio web.';

  @override
  String get enrolledMessage => 'Ya tienes tu inscripción. ¡Feliz aprendizaje!';

  @override
  String get checkout => 'Finalizar compra';

  @override
  String get checkoutFailed => 'No se pudo abrir el pago.';

  @override
  String get loadingCourse => 'Cargando curso';

  @override
  String get overview => 'Resumen';

  @override
  String get curriculum => 'Temario';

  @override
  String get reviews => 'Reseñas';

  @override
  String get questionsAndAnswers => 'Preguntas';

  @override
  String get removeFromWishlist => 'Quitar de favoritos';

  @override
  String get addToWishlist => 'Añadir a favoritos';

  @override
  String get certificate => 'Certificado';

  @override
  String get instructor => 'Instructor';

  @override
  String get noDescription => 'Aún no hay descripción.';

  @override
  String get aboutInstructor => 'Sobre el instructor';

  @override
  String get courseLearn => 'Lo que aprenderás';

  @override
  String get courseRequirements => 'Requisitos';

  @override
  String get courseAudience => 'Para quién es este curso';

  @override
  String get courseIncludes => 'Este curso incluye';

  @override
  String studentCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count estudiantes',
      one: '$count estudiante',
    );
    return '$_temp0';
  }

  @override
  String get curriculumEmpty => 'El temario aparecerá aquí.';

  @override
  String get loadingCurriculum => 'Cargando temario';

  @override
  String get freePreviewLower => 'vista previa gratis';

  @override
  String get lockedLower => 'bloqueado';

  @override
  String get completedLower => 'completado';

  @override
  String get freePreview => 'Vista previa gratis';

  @override
  String get enrollForFree => 'Inscribirme gratis';

  @override
  String get enrollNow => 'Inscribirme ahora';

  @override
  String get coursePrice => 'Precio del curso';

  @override
  String get askQuestion => 'Hacer una pregunta';

  @override
  String get askQuestionHint => '¿Qué quieres preguntar sobre este curso?';

  @override
  String get sendQuestion => 'Enviar pregunta';

  @override
  String get loadingQuestions => 'Cargando preguntas';

  @override
  String get noQuestionsTitle => 'Aún no hay preguntas';

  @override
  String get noQuestionsMessage =>
      'Pregunta al instructor lo que quieras sobre este curso.';

  @override
  String get loadingEllipsis => 'Cargando…';

  @override
  String get showMoreQuestions => 'Ver más preguntas';

  @override
  String get noAnswersYet => 'Aún no hay respuestas';

  @override
  String get writeReply => 'Escribe una respuesta';

  @override
  String get sendReply => 'Enviar respuesta';

  @override
  String get answerNotification =>
      'Recibirás una notificación cuando el instructor responda.';

  @override
  String get loadingQuestion => 'Cargando pregunta';

  @override
  String get writeReview => 'Escribir una reseña';

  @override
  String get editReview => 'Editar tu reseña';

  @override
  String get reviewHint => '¿Qué te gustó? ¿Qué se podría mejorar? (opcional)';

  @override
  String get postReview => 'Publicar reseña';

  @override
  String get chooseRating => 'Elige una calificación de 1 a 5 estrellas.';

  @override
  String get reviewPending =>
      '¡Gracias! Tu reseña aparecerá cuando la academia la apruebe.';

  @override
  String get reviewThanks => '¡Gracias por tu reseña!';

  @override
  String get loadingReviews => 'Cargando reseñas';

  @override
  String get noReviewsBeFirst =>
      'Aún no hay reseñas. Comparte tu opinión antes que nadie.';

  @override
  String get noReviews => 'Aún no hay reseñas.';

  @override
  String get showMoreReviews => 'Ver más reseñas';

  @override
  String starsCount(int stars, int count) {
    return '$stars estrellas: $count';
  }

  @override
  String get reviewAwaitingApproval =>
      'Pendiente de aprobación de la academia.';

  @override
  String personYou(String name) {
    return '$name (tú)';
  }

  @override
  String ratingOutOf5(String rating) {
    return '$rating de 5';
  }

  @override
  String get inProgress => 'En curso';

  @override
  String get completed => 'Completados';

  @override
  String get noCoursesInProgress => 'No hay cursos en curso';

  @override
  String get noCompletedCourses => 'Aún no has completado ningún curso';

  @override
  String get noCoursesInProgressMessage =>
      'Aquí aparecerán los cursos en los que te inscribas.';

  @override
  String get noCompletedCoursesMessage => 'Termina un curso para verlo aquí.';

  @override
  String get browseCourses => 'Explorar cursos';

  @override
  String courseProgressLabel(String title, int percent) {
    return '$title, $percent % completado';
  }

  @override
  String courseProgressNextLabel(String title, int percent, String next) {
    return '$title, $percent % completado, siguiente: $next';
  }

  @override
  String nextItem(String title) {
    return 'Siguiente: $title';
  }

  @override
  String get wishlistEmptyTitle => 'Tu lista de favoritos está vacía';

  @override
  String get wishlistEmptyMessage =>
      'Toca el corazón de un producto para guardarlo aquí.';

  @override
  String get courseComplete => 'Curso completado. ¡Bien hecho!';

  @override
  String lessonComplete(int percent) {
    return 'Lección completada · $percent % del curso hecho';
  }

  @override
  String get keepWatching => 'Seguir viendo';

  @override
  String get watchMore =>
      'Mira más del video antes de marcar esta lección como completada.';

  @override
  String watchAtLeast(int percent) {
    return 'Mira al menos el $percent % del video antes de marcar esta lección como completada.';
  }

  @override
  String get ok => 'Aceptar';

  @override
  String get loadingLesson => 'Cargando lección';

  @override
  String get lessonLocked => 'Esta lección está bloqueada';

  @override
  String get lessonLockedEnroll =>
      'Inscríbete en el curso para abrir esta lección.';

  @override
  String get lessonLockedSignIn => 'Inicia sesión para abrir esta lección.';

  @override
  String lessonPosition(int index, int total) {
    return 'Lección $index de $total';
  }

  @override
  String get lesson => 'Lección';

  @override
  String get lessons => 'Lecciones';

  @override
  String get notes => 'Notas';

  @override
  String get attachments => 'Archivos adjuntos';

  @override
  String get noAttachments => 'Esta lección no tiene archivos adjuntos.';

  @override
  String get previousLesson => 'Lección anterior';

  @override
  String get signInToTrack => 'Inicia sesión para seguir tu progreso';

  @override
  String get markComplete => 'Marcar como completada';

  @override
  String get nextLesson => 'Siguiente lección';

  @override
  String get playingNow => 'reproduciéndose';

  @override
  String sizeBytes(int size) {
    return '$size B';
  }

  @override
  String sizeKilobytes(String size) {
    return '$size KB';
  }

  @override
  String sizeMegabytes(String size) {
    return '$size MB';
  }

  @override
  String get videoFailed => 'No se pudo reproducir el video.';

  @override
  String get loadingVideo => 'Cargando video';

  @override
  String get screenRecording =>
      'La grabación de pantalla está activada. Detén la grabación para seguir viendo.';

  @override
  String get videoUnavailable => 'Este video no está disponible.';

  @override
  String get pause => 'Pausar';

  @override
  String get play => 'Reproducir';

  @override
  String get playAgain => 'Volver a ver';

  @override
  String positionOf(String position, String duration) {
    return '$position de $duration';
  }

  @override
  String playbackSpeedIs(String speed) {
    return 'Velocidad de reproducción $speed';
  }

  @override
  String get exitFullScreen => 'Salir de pantalla completa';

  @override
  String get fullScreen => 'Pantalla completa';

  @override
  String get back10Seconds => 'Retroceder 10 segundos';

  @override
  String get forward10Seconds => 'Avanzar 10 segundos';

  @override
  String get captionsTurnOn => 'Activar subtítulos';

  @override
  String get captionsTurnOff => 'Desactivar subtítulos';

  @override
  String get videoQuality => 'Calidad del video';

  @override
  String get loadingEmbed => 'Cargando contenido insertado';

  @override
  String embedFrom(String host) {
    return 'Contenido insertado de $host';
  }

  @override
  String get openFullScreen => 'Abrir en pantalla completa';

  @override
  String get interactive => 'Interactivo';

  @override
  String get embeddedContent => 'Contenido insertado';

  @override
  String get opensFullScreen => 'Este contenido se abre en pantalla completa.';

  @override
  String get open => 'Abrir';

  @override
  String get rotateScreen => 'Girar pantalla';

  @override
  String get code => 'código';

  @override
  String codeIn(String language) {
    return 'Código en $language';
  }

  @override
  String get copyCode => 'Copiar código';

  @override
  String get codeCopied => 'Código copiado';

  @override
  String get copy => 'Copiar';

  @override
  String get answerTrue => 'Verdadero';

  @override
  String get answerFalse => 'Falso';

  @override
  String get submitQuizTitle => '¿Enviar el cuestionario?';

  @override
  String unansweredQuestions(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Quedan $count preguntas sin responder.',
      one: 'Queda $count pregunta sin responder.',
    );
    return '$_temp0';
  }

  @override
  String get submit => 'Enviar';

  @override
  String get timeUp => 'Se acabó el tiempo. Tus respuestas se enviaron.';

  @override
  String get leaveQuizTitle => '¿Salir del cuestionario?';

  @override
  String get leaveQuizMessage => 'Tus respuestas no se enviarán.';

  @override
  String get leave => 'Salir';

  @override
  String get closeQuiz => 'Cerrar cuestionario';

  @override
  String get loadingQuiz => 'Cargando cuestionario';

  @override
  String timeLeft(String time) {
    return 'Tiempo restante $time';
  }

  @override
  String get quizNoQuestions => 'Este cuestionario aún no tiene preguntas';

  @override
  String questionPosition(int index, int total) {
    return 'Pregunta $index de $total';
  }

  @override
  String get previous => 'Anterior';

  @override
  String get submitQuiz => 'Enviar cuestionario';

  @override
  String get nextQuestion => 'Siguiente pregunta';

  @override
  String timeLimit(String duration) {
    return 'Límite de tiempo: $duration';
  }

  @override
  String passMark(int percent) {
    return 'Nota mínima $percent %';
  }

  @override
  String get unlimitedAttempts => 'Intentos ilimitados';

  @override
  String attemptsUsed(int used, int allowed) {
    return '$used de $allowed intentos usados';
  }

  @override
  String get lastResult => 'Último resultado';

  @override
  String get startQuiz => 'Empezar cuestionario';

  @override
  String get startNewAttempt => 'Empezar un nuevo intento';

  @override
  String get noAttemptsLeft =>
      'Ya usaste todos tus intentos en este cuestionario.';

  @override
  String get youPassed => 'Aprobaste';

  @override
  String get notPassedThisTime => 'Esta vez no aprobaste';

  @override
  String get submittedForReview => 'Enviado para revisión';

  @override
  String yourScore(String score) {
    return 'Tu puntuación: $score %';
  }

  @override
  String passMarkColon(int percent) {
    return 'Nota mínima: $percent %';
  }

  @override
  String get instructorWillReview => 'Tu instructor revisará tus respuestas.';

  @override
  String get backToCourse => 'Volver al curso';

  @override
  String get questionNotSupported =>
      'Esta pregunta no se puede mostrar en la app.';

  @override
  String get answerBelow =>
      'Responde abajo. Tu respuesta se guarda al avanzar.';

  @override
  String get chooseAll => 'Elige todas las que correspondan';

  @override
  String get chooseOne => 'Elige una respuesta';

  @override
  String get quiz => 'Cuestionario';

  @override
  String get noDeliveryDays =>
      'Ahora mismo no hay días de entrega disponibles.';

  @override
  String get deliveryDate => 'Fecha de entrega';

  @override
  String get deliveryDateOptional => 'Fecha de entrega (opcional)';

  @override
  String get emptyCartTitle => '¿Vaciar tu carrito?';

  @override
  String get emptyCartMessage => 'Se quitará todo lo que hay en tu carrito.';

  @override
  String get emptyCart => 'Vaciar carrito';

  @override
  String get orderPlaced => '¡Gracias! Tu pedido está hecho.';

  @override
  String get shopClosedTitle => 'La tienda está cerrada ahora';

  @override
  String get tryLater => 'Inténtalo más tarde.';

  @override
  String get cartEmptyTitle => 'Tu carrito está vacío';

  @override
  String get cartEmptyMessage => 'Aquí aparecerán los productos que añadas.';

  @override
  String get startShopping => 'Empezar a comprar';

  @override
  String get choose => 'Elegir';

  @override
  String get giftMessage => 'Mensaje de regalo (opcional)';

  @override
  String get giftMessageHint => 'Lo añadiremos a tu pedido.';

  @override
  String get subtotal => 'Subtotal';

  @override
  String get deliveryAndTaxes =>
      'El envío y los impuestos se suman al finalizar la compra.';

  @override
  String get fixCartItems =>
      'Cambia o quita los artículos marcados arriba para continuar.';

  @override
  String get chooseDeliveryDate => 'Elige una fecha de entrega para continuar.';

  @override
  String removeItem(String name) {
    return 'Quitar $name';
  }

  @override
  String get customerReviewsShowHere =>
      'Aquí aparecerán las reseñas de los clientes.';

  @override
  String get loadingProduct => 'Cargando producto';

  @override
  String get addedToCart => 'Añadido al carrito';

  @override
  String get cartFull => 'Tu carrito está lleno.';

  @override
  String get viewCart => 'Ver carrito';

  @override
  String cartWithItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Carrito, $count artículos',
      one: 'Carrito, $count artículo',
    );
    return '$_temp0';
  }

  @override
  String get youMayAlsoLike => 'También te puede gustar';

  @override
  String get addToCart => 'Añadir al carrito';

  @override
  String chooseOptions(String options) {
    return 'Elige $options';
  }

  @override
  String get notAvailableInOptions => 'No disponible con estas opciones';

  @override
  String get outOfStock => 'Agotado';

  @override
  String get notSoldInApp => 'Este artículo no se vende en la app.';

  @override
  String get orderingNotOpen =>
      'Los pedidos en la app aún no están disponibles.';

  @override
  String get optionsLower => 'opciones';

  @override
  String get listAnd => ' y ';

  @override
  String get productPhoto => 'Foto del producto';

  @override
  String productPhotoOf(int index, int total) {
    return 'Foto del producto $index de $total';
  }

  @override
  String get quantity => 'Cantidad';

  @override
  String get sortBestSelling => 'Más vendidos';

  @override
  String get sortTopRated => 'Mejor valorados';

  @override
  String get sortName => 'Nombre';

  @override
  String get searchProducts => 'Buscar productos';

  @override
  String get onSale => 'En oferta';

  @override
  String get loadingProducts => 'Cargando productos';

  @override
  String get noProductsTitle => 'No se encontraron productos';

  @override
  String get noProductsMessage => 'Prueba otra búsqueda o categoría.';

  @override
  String get loadingMoreProducts => 'Cargando más productos';

  @override
  String get loadingShop => 'Cargando la tienda';

  @override
  String get shopGettingReady => 'La tienda se está preparando';

  @override
  String get newProductsSoon => 'Pronto habrá productos nuevos aquí.';

  @override
  String get newArrivals => 'Novedades';

  @override
  String get bestSellers => 'Los más vendidos';

  @override
  String get offer => 'Oferta';

  @override
  String wasPrice(String price) {
    return 'antes $price';
  }

  @override
  String get inStock => 'Disponible';

  @override
  String get onBackorder => 'Disponible bajo pedido';

  @override
  String get onSaleLower => 'en oferta';

  @override
  String get outOfStockLower => 'agotado';

  @override
  String get sale => 'Oferta';

  @override
  String get fewer => 'Menos';

  @override
  String quantityIs(int quantity) {
    return 'Cantidad $quantity';
  }

  @override
  String get more => 'Más';

  @override
  String get loadingAppointments => 'Cargando citas';

  @override
  String get noUpcomingAppointments => 'No tienes citas próximas';

  @override
  String get noUpcomingAppointmentsMessage =>
      'Reserva un horario y aparecerá aquí.';

  @override
  String get bookAppointment => 'Reservar una cita';

  @override
  String get noPastAppointments => 'No hay citas anteriores';

  @override
  String get upcoming => 'Próximas';

  @override
  String get past => 'Anteriores';

  @override
  String get cancelAppointmentTitle => '¿Cancelar esta cita?';

  @override
  String get cancelAppointment => 'Cancelar cita';

  @override
  String get appointmentCancelled => 'Tu cita está cancelada.';

  @override
  String get appointment => 'Cita';

  @override
  String get loadingAppointment => 'Cargando cita';

  @override
  String get cancelling => 'Cancelando';

  @override
  String withStaff(String name) {
    return 'Con $name';
  }

  @override
  String withStaffLower(String name) {
    return 'con $name';
  }

  @override
  String get contactToChange => 'Para cambiarla o cancelarla, contáctanos.';

  @override
  String get tooLateToCancel =>
      'Ya es tarde para cancelar en la app. Para cambiarla, contáctanos.';

  @override
  String cancelUpTo(String duration) {
    return 'Puedes cancelar hasta $duration antes de que empiece.';
  }

  @override
  String get gettingReady => 'Preparando todo';

  @override
  String get servicesSoon =>
      'Pronto aparecerán aquí los servicios que puedes reservar.';

  @override
  String get nextAppointment => 'Tu próxima cita';

  @override
  String get services => 'Servicios';

  @override
  String get ourTeam => 'Nuestro equipo';

  @override
  String get loadingService => 'Cargando servicio';

  @override
  String get appointmentBooked => 'Tu cita está reservada.';

  @override
  String get slotTaken => 'Alguien acaba de tomar este horario. Elige otro.';

  @override
  String get withTitle => 'Con';

  @override
  String get chooseTime => 'Elige un horario';

  @override
  String get findingTimes => 'Buscando horarios libres';

  @override
  String bookSlot(String time) {
    return 'Reservar $time';
  }

  @override
  String dayAtTime(String day, String time) {
    return '$day a las $time';
  }

  @override
  String get noTimesThisWeek => 'No hay horarios libres esta semana';

  @override
  String get tryAnotherWeek =>
      'Prueba otra semana o cualquier profesional disponible.';

  @override
  String get nextWeek => 'Semana siguiente';

  @override
  String get previousWeek => 'Semana anterior';

  @override
  String get noTimesThisDay => 'No hay horarios libres este día.';

  @override
  String timesIn(String zone) {
    return 'Las horas son de la zona $zone.';
  }

  @override
  String get anyone => 'Cualquiera';

  @override
  String freeTimeCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count horarios libres',
      one: '$count horario libre',
    );
    return '$_temp0';
  }

  @override
  String get noFreeTimes => 'sin horarios libres';

  @override
  String get confirmYourBooking => 'Confirma tu reserva';

  @override
  String get anyoneAvailable => 'Quien esté disponible';

  @override
  String get noteForBusiness => 'Nota para el negocio (opcional)';

  @override
  String get confirmBooking => 'Confirmar reserva';

  @override
  String get loadingServices => 'Cargando servicios';

  @override
  String get noServicesYet => 'Aún no hay servicios';

  @override
  String get noMatches => 'Sin resultados';

  @override
  String get servicesShowHere =>
      'Aquí aparecerán los servicios que puedes reservar.';

  @override
  String get tryAnotherWord => 'Prueba con otra palabra.';

  @override
  String get searchServices => 'Buscar servicios';

  @override
  String get previewTitle => 'Vista previa de la app';

  @override
  String get previewInstalledAppOnly => 'Disponible en la app instalada';

  @override
  String get previewWebPageNote =>
      'Las páginas web, como videos insertados y páginas de pago, se abren en la app instalada.';

  @override
  String get previewOpenInNewTab => 'Abrir en una pestaña nueva';

  @override
  String get previewCheckoutNote =>
      'El pago funciona en la app instalada. La vista previa nunca cobra.';

  @override
  String get previewSignInNote =>
      'Esta es una vista previa. Inicia sesión con el número de revisión de tienda de tu app y su código. La vista previa nunca envía códigos de inicio de sesión.';

  @override
  String get previewSignInUnavailable =>
      'El inicio de sesión funciona en la app instalada. El servidor de tu app aún no puede iniciar sesiones desde la vista previa.';

  @override
  String get previewNoLink => 'Abre la vista previa desde tu panel de Yallapp.';

  @override
  String get previewExpired =>
      'Este enlace de vista previa caducó. Vuelve a abrir la vista previa desde tu panel de Yallapp.';

  @override
  String get previewInvalid =>
      'Este enlace de vista previa no es válido. Abre la vista previa desde tu panel de Yallapp.';

  @override
  String get previewUnreachable =>
      'No se pudo cargar la vista previa. Revisa tu conexión e inténtalo de nuevo.';

  @override
  String get previewNoContent =>
      'Elige de dónde viene el contenido de tu app en el paso Sitio web de la configuración y vuelve a cargar la vista previa.';

  @override
  String get previewNoPlugin =>
      'Instala el plugin de Yallapp en tu sitio WordPress, activa tu clave de licencia (Yallapp en el menú de WordPress) y vuelve a cargar la vista previa.';

  @override
  String get previewBeingSetUp =>
      'Nuestro equipo está configurando tu sitio WordPress. La vista previa mostrará el contenido de tu app cuando esté listo.';

  @override
  String previewApiBlocked(String origin) {
    return 'La vista previa no pudo acceder al contenido de tu app. Si tu sitio o API bloquea solicitudes de otras direcciones, permite $origin. La guía Connect your own API de la documentación de Yallapp explica cómo.';
  }

  @override
  String get wordingBusiness => 'Negocio';

  @override
  String get wordingCustomer => 'Cliente';

  @override
  String get wordingClinic => 'Clínica';

  @override
  String get wordingPatient => 'Paciente';

  @override
  String get clinicDoctor => 'Médico';

  @override
  String get clinicOurDoctors => 'Nuestros médicos';

  @override
  String get clinicVisits => 'Consultas';

  @override
  String get clinicVisit => 'Consulta';

  @override
  String get clinicBookVisit => 'Reservar consulta';

  @override
  String get clinicNextVisit => 'Tu próxima consulta';

  @override
  String get clinicNoUpcomingVisits => 'No tienes consultas próximas';

  @override
  String get clinicNoUpcomingVisitsMessage =>
      'Reserva una consulta y aparecerá aquí.';

  @override
  String get clinicNoPastVisits => 'No hay consultas anteriores';

  @override
  String get clinicLoadingVisits => 'Cargando consultas';

  @override
  String get clinicLoadingVisit => 'Cargando consulta';

  @override
  String get clinicCancelVisit => 'Cancelar consulta';

  @override
  String get clinicCancelVisitTitle => '¿Cancelar esta consulta?';

  @override
  String get clinicVisitCancelled => 'Tu consulta está cancelada.';

  @override
  String get clinicVisitBooked => 'Tu consulta está reservada.';

  @override
  String get clinicAnyDoctor => 'Cualquier médico';

  @override
  String get clinicAnyDoctorAvailable => 'Cualquier médico disponible';

  @override
  String get clinicNoteForClinic => 'Nota para la clínica (opcional)';

  @override
  String get clinicConfirmVisit => 'Confirma tu consulta';

  @override
  String get intakeTitle => 'Unas preguntas';

  @override
  String intakeIntro(String business) {
    return 'Responde antes de reservar. Solo tú y $business verán tus respuestas.';
  }

  @override
  String get intakeOptional => 'Opcional';

  @override
  String get intakeRequired => 'Responde esta pregunta.';

  @override
  String get intakeChooseOne => 'Elige una opción.';

  @override
  String intakeTooLong(int max) {
    return 'Usa como máximo $max caracteres.';
  }

  @override
  String get intakeChooseDate => 'Elige una fecha';

  @override
  String get yourAnswers => 'Tus respuestas';

  @override
  String answersPrivate(String business) {
    return 'Solo tú y $business verán estas respuestas.';
  }

  @override
  String get staffSpecialties => 'Especialidades';

  @override
  String get staffLanguages => 'Idiomas';

  @override
  String staffAbout(String name) {
    return 'Sobre $name';
  }

  @override
  String get staffViewProfile => 'Ver perfil';

  @override
  String get tabLatest => 'Lo último';

  @override
  String get tabSaved => 'Guardados';

  @override
  String get newsTopStories => 'Portada';

  @override
  String get newsLatest => 'Lo último';

  @override
  String get newsAll => 'Todo';

  @override
  String get newsSearchHint => 'Buscar artículos';

  @override
  String get loadingArticles => 'Cargando artículos';

  @override
  String get noArticlesTitle => 'Aún no hay artículos';

  @override
  String get noArticlesMessage => 'Aquí aparecerán los artículos nuevos.';

  @override
  String get noArticlesFoundTitle => 'No se encontraron artículos';

  @override
  String get noArticlesFoundMessage =>
      'Prueba con otras palabras u otra sección.';

  @override
  String get noSavedTitle => 'No tienes artículos guardados';

  @override
  String get noSavedMessage =>
      'Toca el marcador de un artículo para guardarlo aquí y leerlo después, incluso sin conexión.';

  @override
  String get browseArticles => 'Ver artículos';

  @override
  String get articleSave => 'Guardar artículo';

  @override
  String get articleUnsave => 'Quitar de guardados';

  @override
  String get articleSavedMessage => 'Guardado. Lo encontrarás en Guardados.';

  @override
  String get articleShare => 'Compartir';

  @override
  String articleBy(String author) {
    return 'Por $author';
  }

  @override
  String get articleOpenOnSite => 'Leer en el sitio web';

  @override
  String get linkBlocked =>
      'Este enlace se abre fuera de la app, por eso está bloqueado.';

  @override
  String get notifyBreakingNews => 'Última hora';

  @override
  String get wordingRestaurant => 'Restaurante';

  @override
  String get menuTitle => 'Menú';

  @override
  String get menuSearch => 'Buscar en el menú';

  @override
  String get menuBrowse => 'Ver el menú';

  @override
  String get menuEmptyTitle => 'Aún no hay platos';

  @override
  String get menuEmptyMessage => 'El menú estará disponible pronto.';

  @override
  String get menuLoading => 'Cargando el menú';

  @override
  String get menuMore => 'Más';

  @override
  String get optionsRequired => 'Obligatorio';

  @override
  String get optionsOptional => 'Opcional';

  @override
  String get optionsChooseOne => 'Elige 1';

  @override
  String optionsChooseUpTo(int count) {
    return 'Elige hasta $count';
  }

  @override
  String optionsChooseAtLeast(int count) {
    return 'Elige al menos $count';
  }

  @override
  String optionsAddToCart(String price) {
    return 'Añadir al carrito · $price';
  }

  @override
  String optionsMissing(String group) {
    return 'Elige: $group';
  }

  @override
  String get optionsPriceNote => 'El precio final se confirma en el carrito.';

  @override
  String get fulfilmentHow => 'Recogida o entrega';

  @override
  String get fulfilmentPickup => 'Recogida';

  @override
  String get fulfilmentDelivery => 'A domicilio';

  @override
  String fulfilmentPickupAt(String address) {
    return 'Recoge en $address';
  }

  @override
  String get deliveryAddress => 'Dirección de entrega';

  @override
  String get deliveryAddressHint => 'Calle, edificio y piso';

  @override
  String get deliveryDistrict => 'Barrio';

  @override
  String get deliveryNotes => 'Nota para el repartidor (opcional)';

  @override
  String get deliveryFee => 'Costo de entrega';

  @override
  String deliveryMinimum(String amount) {
    return 'El pedido mínimo para entrega a domicilio es $amount.';
  }

  @override
  String get deliveryEnterAddress => 'Escribe tu dirección de entrega.';

  @override
  String get orderTimeTitle => 'Cuándo';

  @override
  String get orderAsap => 'Lo antes posible';

  @override
  String orderReadyIn(int minutes) {
    return 'Listo en unos $minutes min';
  }

  @override
  String get orderLater => 'Programar para más tarde';

  @override
  String get orderChooseTime => 'Elige un horario';

  @override
  String orderToday(String time) {
    return 'Hoy $time';
  }

  @override
  String orderTomorrow(String time) {
    return 'Mañana $time';
  }

  @override
  String closedNowOpensAt(String time) {
    return 'Cerrado ahora: abre a las $time';
  }

  @override
  String get closedNow => 'Cerrado ahora';

  @override
  String get closedOrderLater => 'Puedes pedir para más tarde.';

  @override
  String get closedComeBack => 'Haz tu pedido cuando estemos abiertos.';

  @override
  String get fulfilmentReceived => 'Recibido';

  @override
  String get fulfilmentPreparing => 'En preparación';

  @override
  String get fulfilmentReady => 'Listo';

  @override
  String get fulfilmentReadyPickup => 'Listo para recoger';

  @override
  String get fulfilmentOutForDelivery => 'En camino';

  @override
  String get fulfilmentCompleted => 'Completado';

  @override
  String get fulfilmentCancelled => 'Cancelado';

  @override
  String get orderCancelledMessage =>
      'Este pedido se canceló. Contáctanos si tienes alguna pregunta.';

  @override
  String get orderPickupAsap => 'Recogida, lo antes posible';

  @override
  String get orderDeliveryAsap => 'Entrega, lo antes posible';

  @override
  String orderPickupAt(String time) {
    return 'Recogida a las $time';
  }

  @override
  String orderDeliveryAt(String time) {
    return 'Entrega a las $time';
  }

  @override
  String get orderUpdatesNote => 'Te enviaremos una notificación en cada paso.';

  @override
  String get orderYourOrder => 'Tu pedido';

  @override
  String get orderTotal => 'Total';

  @override
  String get loadingOrder => 'Cargando tu pedido';

  @override
  String get wordingGym => 'Gimnasio';

  @override
  String get wordingMember => 'Miembro';

  @override
  String get fitnessCoach => 'Entrenador';

  @override
  String get fitnessOurCoaches => 'Nuestros entrenadores';

  @override
  String get fitnessAnyCoach => 'Cualquier entrenador';

  @override
  String get fitnessAnyCoachAvailable => 'Cualquier entrenador libre';

  @override
  String get classesTitle => 'Clases';

  @override
  String get classesLoading => 'Cargando clases';

  @override
  String get classesNone => 'No hay clases este día';

  @override
  String get classesNoneMessage => 'Elige otro día para ver sus clases.';

  @override
  String get classesNextClass => 'Ver la próxima clase';

  @override
  String get classesNoTimetable => 'Aún no hay clases';

  @override
  String classesNoTimetableMessage(String business) {
    return '$business aún no ha añadido sus clases a la app.';
  }

  @override
  String classSpotsLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Quedan $count lugares',
      one: 'Queda $count lugar',
    );
    return '$_temp0';
  }

  @override
  String get classFull => 'Completa';

  @override
  String get classCancelledLabel => 'Cancelada';

  @override
  String get classBookedLabel => 'Tienes tu lugar';

  @override
  String get classBook => 'Reservar';

  @override
  String get classCancel => 'Cancelar';

  @override
  String classBookName(String name) {
    return 'Reservar $name';
  }

  @override
  String classCancelName(String name) {
    return 'Cancelar tu lugar en $name';
  }

  @override
  String get classCancelTitle => '¿Liberar tu lugar?';

  @override
  String classCancelMessage(String name, String when) {
    return '$name, $when. Otra persona podrá ocupar tu lugar.';
  }

  @override
  String get classKeepSpot => 'Conservar mi lugar';

  @override
  String classBooked(String name) {
    return 'Reservaste tu lugar en $name.';
  }

  @override
  String get classSpotCancelled => 'Tu lugar vuelve a estar libre.';

  @override
  String classWith(String name) {
    return 'con $name';
  }

  @override
  String get classSignInToBook => 'Inicia sesión para reservar un lugar.';

  @override
  String get membershipTitle => 'Membresía';

  @override
  String get membershipLoading => 'Cargando tu membresía';

  @override
  String get membershipMine => 'Mi membresía';

  @override
  String get membershipNone => 'Aún no tienes membresía';

  @override
  String get membershipNoneMessage => 'Elige un plan para reservar clases.';

  @override
  String get membershipSignIn =>
      'Inicia sesión para ver tu membresía y comprar un plan.';

  @override
  String get membershipUnlimited => 'Clases ilimitadas';

  @override
  String membershipClassesLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Te quedan $count clases',
      one: 'Te queda $count clase',
    );
    return '$_temp0';
  }

  @override
  String membershipClasses(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count clases',
      one: '$count clase',
    );
    return '$_temp0';
  }

  @override
  String membershipUntil(String date) {
    return 'Hasta el $date';
  }

  @override
  String get membershipNoEnd => 'Sin fecha de fin';

  @override
  String get membershipEnded => 'Terminada';

  @override
  String get membershipCancelled => 'Cancelada';

  @override
  String get membershipActive => 'Activa';

  @override
  String get membershipPlans => 'Planes';

  @override
  String get membershipNoPlans =>
      'Los planes no se venden en la app por ahora. Pregúntanos cuando vengas.';

  @override
  String get membershipBuy => 'Comprar';

  @override
  String membershipBuyName(String name) {
    return 'Comprar $name';
  }

  @override
  String get membershipPerMonth => 'al mes';

  @override
  String get membershipPerQuarter => 'cada 3 meses';

  @override
  String get membershipPerYear => 'al año';

  @override
  String get membershipPack => 'bono de clases';

  @override
  String get membershipBought => 'Tu membresía está activa.';

  @override
  String get membershipSeePlans => 'Ver planes';

  @override
  String get classGiveBack => 'Liberar mi lugar';

  @override
  String get tabEvents => 'Eventos';

  @override
  String get tabTickets => 'Mis entradas';

  @override
  String get eventsSearchHint => 'Buscar eventos';

  @override
  String get eventsAll => 'Todo';

  @override
  String get eventsListView => 'Lista';

  @override
  String get eventsCalendarView => 'Calendario';

  @override
  String get loadingEvents => 'Cargando eventos';

  @override
  String get noEventsTitle => 'Aún no hay nada programado';

  @override
  String get noEventsMessage => 'Aquí aparecerán los eventos nuevos.';

  @override
  String get noEventsFoundTitle => 'No se encontraron eventos';

  @override
  String get noEventsFoundMessage =>
      'Prueba con otras palabras u otra categoría.';

  @override
  String get noEventsOnDay => 'Nada programado este día.';

  @override
  String get eventsPreviousMonth => 'Mes anterior';

  @override
  String get eventsNextMonth => 'Mes siguiente';

  @override
  String eventsOnDay(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count eventos',
      one: '$count evento',
    );
    return '$_temp0';
  }

  @override
  String get eventOnline => 'En línea';

  @override
  String get eventSoldOut => 'Agotado';

  @override
  String get eventCancelledBadge => 'Cancelada';

  @override
  String get eventEndedBadge => 'Terminada';

  @override
  String eventSpotsLeft(int count) {
    return 'Quedan: $count';
  }

  @override
  String get eventCancelledMessage => 'Este evento está cancelado.';

  @override
  String get eventEndedMessage => 'Este evento ya terminó.';

  @override
  String get eventAddToCalendar => 'Añadir al calendario';

  @override
  String get eventShare => 'Compartir';

  @override
  String get eventJoinOnline => 'Unirse en línea';

  @override
  String get eventOnlineNote => 'El enlace para unirte está en tu entrada.';

  @override
  String eventOrganiser(String name) {
    return 'Por $name';
  }

  @override
  String get eventTicketsTitle => 'Entradas';

  @override
  String get eventNoTickets => 'Las entradas aún no están a la venta.';

  @override
  String get eventGetTickets => 'Conseguir entradas';

  @override
  String get eventBuyTickets => 'Comprar entradas';

  @override
  String get eventSalesEnded => 'Venta finalizada';

  @override
  String eventSalesEnd(String date) {
    return 'La venta termina el $date';
  }

  @override
  String get eventNotInApp => 'No se vende en la app';

  @override
  String eventYourTickets(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Tienes $count entradas',
      one: 'Tienes $count entrada',
    );
    return '$_temp0';
  }

  @override
  String get eventSeeTickets => 'Ver mis entradas';

  @override
  String get eventSeeEvent => 'Ver el evento';

  @override
  String get ticketsHowMany => 'Cuántas entradas';

  @override
  String get ticketsNamesTitle => 'Nombre en cada entrada';

  @override
  String ticketNameLabel(int number) {
    return 'Entrada $number';
  }

  @override
  String ticketsGetFree(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Conseguir $count entradas gratis',
      one: 'Conseguir $count entrada gratis',
    );
    return '$_temp0';
  }

  @override
  String get ticketsContinueToPayment => 'Continuar al pago';

  @override
  String get ticketsIssuedMessage =>
      'Listo. Tus entradas están en Mis entradas.';

  @override
  String get ticketsPaidMessage =>
      'Pago recibido. Tus entradas están en Mis entradas.';

  @override
  String get ticketsSignInTitle => 'Tus entradas están aquí';

  @override
  String get ticketsSignInMessage =>
      'Inicia sesión para ver tus entradas y mostrarlas en la puerta.';

  @override
  String get noTicketsTitle => 'Aún no tienes entradas';

  @override
  String get noTicketsMessage =>
      'Aquí aparecerán las entradas que consigas, con un código QR para la puerta.';

  @override
  String get browseEvents => 'Ver eventos';

  @override
  String get ticketsOfflineNote =>
      'Estás sin conexión: estas son las entradas guardadas en este teléfono.';

  @override
  String get ticketStatusValid => 'Válida';

  @override
  String get ticketStatusUsed => 'Usada';

  @override
  String get ticketStatusCancelled => 'Cancelada';

  @override
  String get ticketStatusRefunded => 'Reembolsada';

  @override
  String refundedAmount(String amount) {
    return 'Reembolsado: $amount';
  }

  @override
  String ticketUsedAt(String time) {
    return 'Ingreso registrado $time';
  }

  @override
  String get ticketShowAtDoor => 'Muestra este código en la puerta';

  @override
  String get ticketCancel => 'Cancelar entrada';

  @override
  String get ticketCancelTitle => '¿Cancelar esta entrada?';

  @override
  String get ticketCancelMessage =>
      'Tu lugar vuelve a la venta. No se puede deshacer.';

  @override
  String get ticketCancelledMessage => 'Entrada cancelada.';

  @override
  String ticketQrLabel(String name) {
    return 'Código QR de la entrada de $name';
  }

  @override
  String get tabCampaigns => 'Campañas';

  @override
  String get tabMyDonations => 'Mis donaciones';

  @override
  String get loadingCampaigns => 'Cargando campañas';

  @override
  String get noCampaignsTitle => 'Aún no hay campañas';

  @override
  String get noCampaignsMessage => 'Aquí aparecerán las campañas.';

  @override
  String campaignRaisedOf(String raised, String goal) {
    return '$raised de $goal';
  }

  @override
  String campaignRaised(String raised) {
    return '$raised recaudados';
  }

  @override
  String campaignDonors(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count donantes',
      one: '$count donante',
      zero: 'Aún no hay donantes',
    );
    return '$_temp0';
  }

  @override
  String get campaignGoalReached => 'Meta alcanzada';

  @override
  String get campaignEnded => 'Finalizada';

  @override
  String campaignEndsOn(String date) {
    return 'Termina el $date';
  }

  @override
  String get donateTitle => 'Donar';

  @override
  String get donateChooseAmount => 'Elige un importe';

  @override
  String get donateOtherAmount => 'Otro importe';

  @override
  String donateMinimum(String amount) {
    return 'La donación mínima es $amount.';
  }

  @override
  String get donateAmountInvalid => 'Escribe un importe, por ejemplo 250.';

  @override
  String get donateChooseOne => 'Elige uno de los importes.';

  @override
  String get donateOnce => 'Una vez';

  @override
  String get donateMonthly => 'Mensual';

  @override
  String get donateAnonymous => 'Donar de forma anónima';

  @override
  String get donateAnonymousHint => 'Tu nombre no aparecerá en la campaña.';

  @override
  String get donateMessage => 'Mensaje (opcional)';

  @override
  String get donateMessageHint =>
      'Unas palabras que se muestran con tu donación';

  @override
  String donateButton(String amount) {
    return 'Donar $amount';
  }

  @override
  String get donateOnWebsite => 'Donar en nuestro sitio web';

  @override
  String get donateOnWebsiteNote =>
      'Tu donación se hace en nuestro sitio web, en tu navegador. Vuelve a la app cuando termines.';

  @override
  String get donateClosed => 'Esta campaña ha terminado. Gracias por tu apoyo.';

  @override
  String get donateThanks => '¡Gracias por tu donación!';

  @override
  String get donateFailed =>
      'No se pudo abrir la página de donación. Inténtalo de nuevo.';

  @override
  String get donateSignInHint =>
      'Inicia sesión primero para guardar tus donaciones y recibos en la app.';

  @override
  String get recentDonations => 'Donaciones recientes';

  @override
  String get anonymousDonor => 'Anónimo';

  @override
  String get loadingDonations => 'Cargando donaciones';

  @override
  String get myDonationsSignInTitle => 'Tus donaciones';

  @override
  String get myDonationsSignInMessage =>
      'Inicia sesión para ver tus donaciones y sus recibos.';

  @override
  String get noDonationsTitle => 'Aún no hay donaciones';

  @override
  String get noDonationsMessage =>
      'Aquí aparecerán, con sus recibos, las donaciones que hagas con la sesión iniciada.';

  @override
  String get donationReceipt => 'Recibo';

  @override
  String get downloadReceipt => 'Descargar recibo';

  @override
  String get shipmentTitle => 'Envío';

  @override
  String shippedOnDate(String date) {
    return 'Enviado el $date';
  }

  @override
  String trackingNumberLine(String number) {
    return 'Número de seguimiento: $number';
  }

  @override
  String get copyTrackingNumber => 'Copiar número de seguimiento';

  @override
  String get trackingNumberCopied => 'Número de seguimiento copiado.';

  @override
  String get trackShipment => 'Seguir envío';

  @override
  String waybillLine(String waybill) {
    return 'Guía de envío: $waybill';
  }

  @override
  String get openWaybill => 'Abrir la guía de envío';

  @override
  String get donationSeeCampaign => 'Ver la campaña';

  @override
  String get notifyCampaignUpdates => 'Novedades de las campañas';

  @override
  String get pageOpenNow => 'Abierto ahora';

  @override
  String get pageClosedDay => 'Cerrado';

  @override
  String get pageToday => 'Hoy';

  @override
  String get pageDirections => 'Cómo llegar';

  @override
  String get pageWebsite => 'Sitio web';

  @override
  String get countdownDays => 'Días';

  @override
  String get countdownHours => 'Horas';

  @override
  String get countdownMinutes => 'Mín.';

  @override
  String get countdownSeconds => 'Seg';

  @override
  String get socialWhatsappChannel => 'Canal de WhatsApp';

  @override
  String ratingOutOfFive(int count) {
    return '$count de 5 estrellas';
  }

  @override
  String slideOf(int index, int count) {
    return 'Diapositiva $index de $count';
  }

  @override
  String get privacyGroup => 'Privacidad';

  @override
  String get shareUsageStatistics => 'Compartir estadísticas de uso';

  @override
  String shareUsageNote(String app) {
    return 'Ayuda a $app a saber cómo se usa la app, por ejemplo qué pantallas y artículos se abren. Nunca se envían tu nombre, teléfono ni correo.';
  }

  @override
  String get shareLink => 'Compartir';

  @override
  String get sendCrashReports => 'Enviar informes de errores';

  @override
  String get sendCrashReportsHint =>
      'Cuando algo falla, la app envía lo que pasó, su versión y el tipo de teléfono para poder arreglarlo. Nunca tu nombre, número ni lo que escribiste.';

  @override
  String get downloadNeedsInternetVideo =>
      'El video de esta lección se reproduce desde un sitio de videos, así que necesita internet. No se puede guardar para verlo sin conexión.';

  @override
  String get downloadNeedsInternetPage =>
      'Esta lección muestra una página web, así que necesita internet. No se puede guardar para verla sin conexión.';

  @override
  String get downloadsOff =>
      'En esta app no se pueden guardar lecciones para verlas sin conexión.';

  @override
  String get downloadNotAvailable =>
      'Esta lección no se puede guardar para verla sin conexión.';

  @override
  String get downloadFailed => 'La descarga no terminó. Inténtalo de nuevo.';

  @override
  String get downloadWaitsForConnection => 'Esperando conexión.';

  @override
  String downloadsSkipped(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other:
          'No se guardaron $count lecciones: sus videos se reproducen desde un sitio de videos, así que necesitan internet.',
      one:
          'No se guardó $count lección: su video se reproduce desde un sitio de videos, así que necesita internet.',
    );
    return '$_temp0';
  }

  @override
  String downloadsExpired(int days) {
    return 'Tus lecciones guardadas se eliminaron: la app no pudo comprobar tu acceso durante $days días. Conéctate a internet y guárdalas de nuevo.';
  }

  @override
  String get downloadsTurnedOff =>
      'Tus lecciones guardadas se eliminaron: en esta app ya no se pueden guardar lecciones.';

  @override
  String downloadsAccessEnded(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other:
          'Se eliminaron $count lecciones guardadas porque terminó tu acceso.',
      one: 'Se eliminó $count lección guardada porque terminó tu acceso.',
    );
    return '$_temp0';
  }

  @override
  String get downloadsNotificationRunning => 'Guardando para ver sin conexión';

  @override
  String get downloadsNotificationPaused => 'Descarga en pausa';

  @override
  String get downloadsNotificationDone => 'Disponible sin conexión';

  @override
  String get downloadsNotificationDoneBody =>
      'Ya puedes ver tus lecciones sin internet.';

  @override
  String get downloadsNotificationFailed => 'Error en la descarga';

  @override
  String get downloads => 'Descargas';

  @override
  String get downloadLesson => 'Guardar sin conexión';

  @override
  String get downloadCourse => 'Guardar curso sin conexión';

  @override
  String downloadSaving(int saved, int total) {
    return 'Guardando sin conexión · $saved de $total';
  }

  @override
  String downloadSavingLesson(int percent) {
    return 'Guardando sin conexión · $percent %';
  }

  @override
  String get downloadSaved => 'Disponible sin conexión';

  @override
  String downloadCourseSaved(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count lecciones guardadas sin conexión',
      one: '$count lección guardada sin conexión',
    );
    return '$_temp0';
  }

  @override
  String get downloadQueued => 'Esperando para descargar';

  @override
  String get downloadPaused => 'En pausa';

  @override
  String get downloadPause => 'Pausar';

  @override
  String get downloadResume => 'Reanudar';

  @override
  String get downloadRetry => 'Reintentar';

  @override
  String get downloadCancel => 'Cancelar descarga';

  @override
  String get downloadDelete => 'Eliminar de este teléfono';

  @override
  String get downloadsDeleteAll => 'Eliminar todas las descargas';

  @override
  String get downloadsDeleteAllConfirm =>
      '¿Eliminar todas las lecciones guardadas de este teléfono? Con conexión puedes volver a guardarlas.';

  @override
  String get downloadsDeleteCourseConfirm =>
      '¿Eliminar de este teléfono las lecciones guardadas de este curso?';

  @override
  String get delete => 'Eliminar';

  @override
  String get downloadsStorage => 'Espacio usado';

  @override
  String get downloadsWifiOnly => 'Descargar solo con Wi-Fi';

  @override
  String get downloadsWifiOnlyHint =>
      'Ahorra tus datos móviles: las descargas esperan a que tengas Wi-Fi.';

  @override
  String get downloadsEmptyTitle => 'Aún no hay descargas';

  @override
  String get downloadsEmptyMessage =>
      'Guarda una lección o un curso completo para verlo sin internet: busca Guardar sin conexión en un curso o una lección.';

  @override
  String downloadsNote(int days) {
    return 'Las lecciones guardadas se conservan cifradas dentro de esta app, nunca en tu galería ni en tus archivos. Se eliminan cuando termina tu acceso al curso o tras $days días sin conexión.';
  }

  @override
  String downloadsKeptFor(int days) {
    String _temp0 = intl.Intl.pluralLogic(
      days,
      locale: localeName,
      other: 'Se conserva $days días más sin conexión',
      one: 'Se conserva $days día más sin conexión',
    );
    return '$_temp0';
  }

  @override
  String get downloadsUnsupported =>
      'Las descargas funcionan en la app de tu teléfono.';

  @override
  String get downloadStarted =>
      'Guardando para ver sin conexión. Puedes seguir usando la app.';

  @override
  String downloadCourseStarted(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Guardando $count lecciones sin conexión.',
      one: 'Guardando $count lección sin conexión.',
      zero: 'Todas las lecciones que puedes abrir ya están guardadas.',
    );
    return '$_temp0';
  }

  @override
  String downloadCourseSize(String lessons, String size) {
    return '$lessons · $size';
  }

  @override
  String sizeGigabytes(String size) {
    return '$size GB';
  }

  @override
  String get lessonCompleteOffline =>
      'Marcada como completada. Se enviará cuando vuelvas a tener conexión.';

  @override
  String get reviewCourse => 'Repasar curso';

  @override
  String courseCompletedOn(String date) {
    return 'Completado el $date';
  }

  @override
  String get courseCompletedTitle => 'Has completado este curso';

  @override
  String get viewCertificate => 'Ver certificado';

  @override
  String get startCourseAgain => 'Empezar el curso de nuevo';

  @override
  String get startCourseAgainTitle => '¿Empezar el curso de nuevo?';

  @override
  String get startCourseAgainMessage =>
      'Se borrará tu progreso en este curso: las lecciones completadas y dónde se detuvo cada video. Conservas tu inscripción y empiezas desde la primera lección.';

  @override
  String get startCourseAgainConfirm => 'Empezar de nuevo';

  @override
  String completedCourseLabel(String title) {
    return '$title, completado';
  }

  @override
  String get screenProtected =>
      'Este contenido está protegido. Se oculta mientras se graba o se comparte la pantalla.';

  @override
  String get screenshotProtected =>
      'Este contenido está protegido: no se permiten capturas de pantalla.';

  @override
  String get fileOpenFailed => 'No se pudo abrir este archivo.';

  @override
  String get fileInAppOnly => 'Este archivo no se puede mostrar aquí';

  @override
  String get fileInAppOnlyMessage =>
      'Los archivos del curso solo se abren dentro de la app, que muestra PDF, imágenes y texto. Pide a tu profesor este archivo en PDF.';

  @override
  String get fileInAppOnlyMessageApp =>
      'Este archivo solo se abre dentro de la app, que muestra PDF, imágenes y texto. Pídelo en PDF.';

  @override
  String pageOf(int page, int total) {
    return 'Página $page de $total';
  }

  @override
  String get coursePasswordTitle => 'Este curso tiene contraseña';

  @override
  String get coursePasswordWebsite =>
      'Escribe su contraseña en el sitio web. Cuando te unas al curso allí, también se abrirá aquí.';

  @override
  String get coursePasswordInApp => 'No se puede abrir en la app.';

  @override
  String get courseOpenOnWebsite => 'Abrir en el sitio web';

  @override
  String get membershipShowAtDoor => 'Muestra esto en la puerta';

  @override
  String membershipQrLabel(String plan) {
    return 'Código QR de tu membresía $plan';
  }

  @override
  String get reviewReplyTitle => 'Respuesta de la academia';

  @override
  String get reviewHiddenNote =>
      'Ocultado por la academia. Solo tú puedes verlo.';

  @override
  String get qnaHiddenNote => 'Ocultado por la academia. Solo tú puedes verlo.';

  @override
  String get membershipFrozen => 'Congelada';

  @override
  String membershipFrozenUntil(String date) {
    return 'Congelada hasta el $date';
  }

  @override
  String get membershipFrozenOpen => 'Congelada hasta que se reactive';

  @override
  String membershipFreezesOn(String date) {
    return 'Congelada desde el $date';
  }

  @override
  String get membershipFrozenAtDoor =>
      'Tu membresía está congelada, así que este código no te dejará entrar hasta que se reactive.';

  @override
  String get tabChat => 'Chat';

  @override
  String get chatTitle => 'Chat';

  @override
  String get chatLoading => 'Cargando chats';

  @override
  String get chatEmptyTitle => 'Aún no hay chats';

  @override
  String get chatEmptyMessage => 'Aquí aparecerán tus chats.';

  @override
  String chatSignInTitle(String business) {
    return 'Chatear con $business';
  }

  @override
  String get chatSignInMessage =>
      'Inicia sesión para enviar mensajes y recibir respuestas aquí.';

  @override
  String get chatStart => 'Enviar un mensaje';

  @override
  String get chatCourseGroup => 'Grupo del curso';

  @override
  String chatMemberCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count miembros',
      one: '$count miembro',
    );
    return '$_temp0';
  }

  @override
  String get chatNoMessagesTitle => 'Saluda';

  @override
  String get chatNoMessagesMessage =>
      'Aquí aparecerán los mensajes que envíes y recibas.';

  @override
  String get chatLoadingMessages => 'Cargando mensajes';

  @override
  String get chatOlder => 'Ver mensajes anteriores';

  @override
  String get chatAttach => 'Adjuntar';

  @override
  String get chatGallery => 'Foto o video';

  @override
  String get chatTakePhoto => 'Tomar una foto';

  @override
  String get chatRecordVideo => 'Grabar un video';

  @override
  String get chatChooseFile => 'Archivo';

  @override
  String get chatPhoto => 'Foto';

  @override
  String get chatVideo => 'Video';

  @override
  String get chatVoice => 'Mensaje de voz';

  @override
  String get chatFile => 'Archivo';

  @override
  String get chatRecord => 'Grabar un mensaje de voz';

  @override
  String chatRecording(String time) {
    return 'Grabando $time';
  }

  @override
  String get chatStopAndSend => 'Enviar mensaje de voz';

  @override
  String get chatMicDenied =>
      'Permite el micrófono en la configuración del teléfono para grabar mensajes de voz.';

  @override
  String get chatSending => 'Enviando';

  @override
  String chatUploading(int percent) {
    return 'Enviando $percent %';
  }

  @override
  String get chatNotSent => 'No enviado. Toca para reintentar.';

  @override
  String get chatDeleted => 'Este mensaje se eliminó.';

  @override
  String get chatDeleteMessage => 'Eliminar mensaje';

  @override
  String get chatDeleteConfirm => '¿Eliminar este mensaje para todos?';

  @override
  String get chatReport => 'Denunciar';

  @override
  String get chatReportTitle => '¿Por qué denuncias este mensaje?';

  @override
  String get chatReportSpam => 'Spam';

  @override
  String get chatReportAbuse => 'Abuso o acoso';

  @override
  String get chatReportInappropriate => 'Contenido inapropiado';

  @override
  String get chatReportOther => 'Otro motivo';

  @override
  String chatReported(String business) {
    return 'Gracias. $business lo revisará.';
  }

  @override
  String get chatMembers => 'Miembros';

  @override
  String get chatBlock => 'Bloquear';

  @override
  String get chatUnblock => 'Desbloquear';

  @override
  String chatBlockTitle(String name) {
    return '¿Bloquear a $name?';
  }

  @override
  String chatBlockMessage(String name) {
    return 'No verás los mensajes de $name en ningún grupo. No se le avisará.';
  }

  @override
  String get chatBlocked => 'Bloqueado';

  @override
  String get chatCantSend =>
      'Puedes leer este chat, pero no enviar mensajes en él.';

  @override
  String get chatTooBig => 'Este archivo es demasiado grande para enviarlo.';

  @override
  String get chatStorageFull =>
      'Ahora no se pueden enviar archivos. Aún puedes enviar texto.';

  @override
  String get chatFileType =>
      'Este tipo de archivo no se puede enviar. Envía una foto, un video o un archivo PDF, Word, Excel, PowerPoint o de texto.';

  @override
  String get chatUnavailable => 'El chat no está disponible ahora.';

  @override
  String get chatUploadRefused =>
      'No se pudo enviar el archivo. Inténtalo de nuevo.';

  @override
  String get chatUploadExpired =>
      'El enlace para enviar el archivo caducó. Inténtalo de nuevo.';

  @override
  String get chatPlayVoice => 'Reproducir mensaje de voz';

  @override
  String get chatPauseVoice => 'Pausar mensaje de voz';

  @override
  String chatOpenFile(String name) {
    return 'Abrir $name';
  }

  @override
  String chatMessageFrom(String name, String text) {
    return '$name: $text';
  }

  @override
  String get chatMore => 'Más';

  @override
  String chatBlockPerson(String name) {
    return 'Bloquear a $name';
  }

  @override
  String opensOn(String date) {
    return 'Se abre el $date';
  }

  @override
  String accessUntil(String date) {
    return 'Acceso hasta el $date';
  }

  @override
  String get siteMemberships => 'Mis membresías';

  @override
  String get siteMembershipsNoneTitle => 'No tienes membresías';

  @override
  String get siteMembershipsNoneMessage =>
      'Aquí aparecen las membresías y suscripciones que tienes en nuestro sitio web.';

  @override
  String get siteMembershipsManaged =>
      'Las membresías se gestionan en nuestro sitio web.';

  @override
  String get siteMembershipActive => 'Activa';

  @override
  String get siteMembershipOnHold => 'En espera';

  @override
  String get siteMembershipCancelled => 'Cancelada';

  @override
  String siteMembershipRenews(String date) {
    return 'Se renueva el $date';
  }

  @override
  String siteMembershipEnds(String date) {
    return 'Termina el $date';
  }

  @override
  String siteMembershipCourses(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count cursos',
      one: '$count curso',
    );
    return '$_temp0';
  }

  @override
  String get courseMembershipTitle => 'Para miembros';

  @override
  String courseMembershipPlans(String plans) {
    return 'Este curso viene incluido en una membresía de nuestro sitio web: $plans.';
  }

  @override
  String get courseMembershipAny =>
      'Este curso viene incluido en una membresía de nuestro sitio web.';

  @override
  String get courseMembershipWebsite => 'Ver membresías en el sitio web';

  @override
  String get couponHave => '¿Tienes un cupón?';

  @override
  String get couponCode => 'Código de cupón';

  @override
  String get couponApply => 'Aplicar';

  @override
  String get couponRemove => 'Quitar cupón';

  @override
  String couponApplied(String code) {
    return 'Código $code aplicado';
  }

  @override
  String couponAtCheckout(String code) {
    return '$code se aplica al finalizar la compra.';
  }

  @override
  String couponNotApplied(String code) {
    return 'El código $code no se aplica.';
  }

  @override
  String get cartDiscount => 'Descuento';

  @override
  String get cartShipping => 'Envío';

  @override
  String get cartTaxes => 'Impuestos';

  @override
  String get cartTotal => 'Total';

  @override
  String get plusShippingAtCheckout =>
      'El envío y los impuestos se suman al finalizar la compra.';

  @override
  String get notifyOrderUpdates => 'Estado de pedidos';

  @override
  String get requestReturn => 'Devolver este pedido';

  @override
  String get returnReasonTitle => '¿Por qué lo devuelves?';

  @override
  String get returnReasonDamaged => 'Llegó dañado';

  @override
  String get returnReasonWrongItem => 'Artículo equivocado';

  @override
  String get returnReasonNotAsDescribed => 'No coincide con la descripción';

  @override
  String get returnReasonNoLongerNeeded => 'Ya no lo necesito';

  @override
  String get returnReasonOther => 'Otro motivo';

  @override
  String get returnNote => 'Nota para la tienda (opcional)';

  @override
  String get returnNoteRequired => 'Explica el motivo a la tienda';

  @override
  String get sendReturnRequest => 'Enviar solicitud';

  @override
  String get returnRequested =>
      'Devolución solicitada. La tienda responderá aquí.';

  @override
  String get returnStatusRequested => 'Devolución solicitada';

  @override
  String get returnStatusApproved => 'Devolución aprobada';

  @override
  String get returnStatusDeclined => 'Devolución rechazada';

  @override
  String returnShopReply(String reply) {
    return 'La tienda: $reply';
  }

  @override
  String get myPoints => 'Mis puntos';

  @override
  String pointsBalance(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count puntos',
      one: '$count punto',
    );
    return '$_temp0';
  }

  @override
  String pointsWorth(String value) {
    return 'Equivale a $value de descuento en tus próximos pedidos';
  }

  @override
  String pointsRule(String spend, String value) {
    return 'Ganas 1 punto por cada $spend que gastes en productos. Cada punto vale $value.';
  }

  @override
  String cartPointsFrom(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Úsalos cuando tengas $count puntos.',
      one: 'Úsalos cuando tengas $count punto.',
    );
    return '$_temp0';
  }

  @override
  String cartUsePoints(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Usar $count puntos',
      one: 'Usar $count punto',
    );
    return '$_temp0';
  }

  @override
  String cartPointsWorth(String value) {
    return '$value de descuento en este pedido';
  }

  @override
  String get cartPointsDiscount => 'Puntos';

  @override
  String get pointsHistory => 'Historial';

  @override
  String get pointsReasonEarned => 'Ganados';

  @override
  String get pointsReasonUsed => 'Usados';

  @override
  String get pointsReasonGivenBack => 'Devueltos';

  @override
  String get pointsReasonTakenBack => 'Descontados';

  @override
  String get noPointsYet =>
      'Aún no tienes puntos. Los ganas cuando se completan tus pedidos.';

  @override
  String orderPointsUsed(int count, String amount) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count puntos usados: −$amount',
      one: '$count punto usado: −$amount',
    );
    return '$_temp0';
  }

  @override
  String orderPointsEarned(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count puntos ganados',
      one: '$count punto ganado',
    );
    return '$_temp0';
  }

  @override
  String cartTaxIncluded(String amount, String tax) {
    return 'Incluye $amount de $tax';
  }

  @override
  String payOutsideDue(String total, String date, String number) {
    return 'Paga $total antes del $date como se indica abajo e incluye el número de pedido $number en el pago. La tienda confirmará tu pedido cuando llegue el pago.';
  }

  @override
  String get pageFormSent => 'Enviado. Gracias.';

  @override
  String get pageFormSignIn => 'Inicia sesión para enviar';

  @override
  String get pageFormRequired => 'Este campo es obligatorio';

  @override
  String get pageFormInvalidEmail => 'Escribe un correo válido';

  @override
  String get pageFormInvalidPhone => 'Escribe un número de teléfono válido';

  @override
  String get pageFormInvalidNumber => 'Escribe un número';

  @override
  String get pageFormChooseOne => 'Elige una opción';

  @override
  String storePricePerMonth(String price) {
    return '$price / mes';
  }

  @override
  String storePricePerYear(String price) {
    return '$price / año';
  }

  @override
  String get storeSubscribe => 'Suscribirme';

  @override
  String get storeMembershipSubscribe =>
      'Suscríbete a una membresía para abrir este curso.';

  @override
  String storeSubscriptionTerms(String store) {
    return 'El pago se carga a tu cuenta de $store al confirmar la compra. La suscripción se renueva automáticamente al mismo precio en cada periodo hasta que la canceles. Puedes gestionarla o cancelarla en la configuración de tu cuenta de $store.';
  }

  @override
  String get storeManageSubscription => 'Gestionar suscripción';

  @override
  String get storeRestorePurchases => 'Restaurar compras';

  @override
  String get storePurchasesGroup => 'Compras';

  @override
  String get storeRestored => 'Tus compras se han restaurado.';

  @override
  String get storeRestoredNone =>
      'No hay compras que restaurar en esta cuenta.';

  @override
  String get storePending =>
      'Esperando el pago. Tendrás acceso cuando se complete.';

  @override
  String get storeMembershipActive => 'Tu membresía está activa.';

  @override
  String get storeRetryLater =>
      'Tu compra se realizó. No pudimos confirmarla ahora y lo volveremos a intentar automáticamente.';

  @override
  String get storeInvalidReceipt =>
      'No se pudo usar esta compra. Si se te cobró, contáctanos.';

  @override
  String get storePurchaseInUse =>
      'Esta compra pertenece a otra cuenta de la app. Inicia sesión con esa cuenta para usarla.';

  @override
  String get storePurchaseEnded => 'Esta compra terminó o se reembolsó.';

  @override
  String get storePurchaseFailed =>
      'La compra no se completó. Inténtalo de nuevo.';

  @override
  String get storeUnavailable =>
      'Las compras no están disponibles en este dispositivo por ahora.';

  @override
  String get headerSearch => 'Buscar';

  @override
  String get tabSend => 'Enviar';

  @override
  String get tabShipments => 'Mis envíos';

  @override
  String get tabCourier => 'Repartidor';

  @override
  String get sendTitle => 'Enviar un paquete';

  @override
  String get sendService => 'Servicio';

  @override
  String get sendPickup => 'Recogida';

  @override
  String get sendDropoff => 'Entrega';

  @override
  String get placeAddress => 'Dirección';

  @override
  String get placeDetails => 'Edificio, piso, punto de referencia (opcional)';

  @override
  String get placeUseMyLocation => 'Mi ubicación';

  @override
  String get placePasteLink => 'Pegar un enlace de mapas';

  @override
  String get placeOnMap => 'En el mapa';

  @override
  String get placeLocated => 'Ubicación fijada';

  @override
  String get placeNotLocated => 'Aún sin ubicación (opcional)';

  @override
  String get placeLocationNeeded =>
      'Fija este lugar con tu ubicación, un enlace de mapas o el mapa: el precio depende de la distancia.';

  @override
  String get placeRemoveLocation => 'Quitar';

  @override
  String get pasteLinkTitle => 'Pegar un enlace de mapas';

  @override
  String get pasteLinkHint =>
      'Un enlace de Google Maps o Apple Maps, o una ubicación compartida por WhatsApp';

  @override
  String get pasteLinkUse => 'Usar este lugar';

  @override
  String get pasteLinkFailed => 'No encontramos ningún lugar en este enlace.';

  @override
  String get locateOff =>
      'Activa la ubicación en la configuración del teléfono.';

  @override
  String get locateDenied =>
      'Permite que la app use tu ubicación en la configuración del teléfono.';

  @override
  String get locateFailed =>
      'No pudimos saber dónde estás. Inténtalo de nuevo o marca el lugar en el mapa.';

  @override
  String get mapPickTitle => 'Mueve el mapa hasta el lugar';

  @override
  String get mapPickConfirm => 'Usar este lugar';

  @override
  String get sendZone => 'Zona';

  @override
  String get sendRecipient => 'Destinatario';

  @override
  String get recipientName => 'Nombre';

  @override
  String get recipientPhone => 'Número de teléfono';

  @override
  String get sendParcelSection => 'Paquete';

  @override
  String get parcelSmall => 'Pequeño';

  @override
  String get parcelMedium => 'Mediano';

  @override
  String get parcelLarge => 'Grande';

  @override
  String get parcelDescription => 'Qué contiene (opcional)';

  @override
  String get sendNotes => 'Notas para el repartidor (opcional)';

  @override
  String get sendPayment => 'Pago';

  @override
  String get payCash => 'Efectivo al repartidor';

  @override
  String get payCard => 'Tarjeta';

  @override
  String get sendPrice => 'Precio';

  @override
  String get sendPriceCalculating => 'Calculando…';

  @override
  String get sendPriceMissing =>
      'Escribe las dos direcciones para ver el precio.';

  @override
  String distanceKm(String km) {
    return '$km km';
  }

  @override
  String get sendButton => 'Enviar el paquete';

  @override
  String get sendSignIn => 'Inicia sesión para enviar';

  @override
  String get sendFillPlace => 'Escribe las direcciones de recogida y entrega.';

  @override
  String get sendFillRecipient =>
      'Escribe el nombre y el número de teléfono del destinatario.';

  @override
  String get sendSent =>
      'Enviado. Te avisaremos cuando un repartidor esté en camino.';

  @override
  String get sendPaid => 'Pagado. Tu paquete espera un repartidor.';

  @override
  String get loadingShipments => 'Cargando envíos';

  @override
  String get noShipmentsTitle => 'Aún no hay envíos';

  @override
  String get noShipmentsMessage =>
      'Aquí aparecen los paquetes que envíes, con cada etapa.';

  @override
  String get shipmentsSignInTitle => 'Tus envíos';

  @override
  String get shipmentsSignInMessage =>
      'Inicia sesión para enviar paquetes y seguirlos.';

  @override
  String shipmentHeading(String reference) {
    return 'Envío $reference';
  }

  @override
  String get shipmentAwaitingPayment => 'Esperando el pago';

  @override
  String get shipmentPending => 'Esperando un repartidor';

  @override
  String get shipmentAssigned => 'Repartidor en camino para recogerlo';

  @override
  String get shipmentPickedUp => 'Recogido';

  @override
  String get shipmentOnTheWay => 'En camino';

  @override
  String get shipmentDelivered => 'Entregado';

  @override
  String get shipmentFailed => 'No se pudo entregar';

  @override
  String get shipmentCancelled => 'Cancelada';

  @override
  String get shipmentCourier => 'Repartidor';

  @override
  String get callCourier => 'Llamar';

  @override
  String get shipmentWaitingCourier =>
      'Estamos buscando un repartidor para tu paquete.';

  @override
  String trackingCourierAt(String time) {
    return 'Posición del repartidor · $time';
  }

  @override
  String get trackingOpenMap => 'Abrir en mapas';

  @override
  String get trackingNoPosition =>
      'Verás dónde está el repartidor cuando comparta su posición.';

  @override
  String get paymentPaid => 'De pago';

  @override
  String get paymentUnpaid => 'Aún sin pagar';

  @override
  String get payNow => 'Pagar ahora';

  @override
  String get cancelShipment => 'Cancelar el envío';

  @override
  String get cancelShipmentConfirm => '¿Cancelar este envío?';

  @override
  String get cancelShipmentYes => 'Sí, cancelar';

  @override
  String get keepIt => 'No, conservar';

  @override
  String get shipmentCancelledToast => 'Cancelado.';

  @override
  String get shipmentStages => 'Etapas';

  @override
  String get directionsButton => 'Cómo llegar';

  @override
  String get courierTitle => 'Repartidor';

  @override
  String get courierOnDuty => 'En servicio';

  @override
  String get courierOffDutyHint =>
      'Fuera de servicio: no se te ofrecen trabajos nuevos.';

  @override
  String courierDeliveredToday(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count entregas hoy',
      one: '$count entrega hoy',
      zero: 'Aún no hay entregas hoy',
    );
    return '$_temp0';
  }

  @override
  String get courierMyJobs => 'Mis trabajos';

  @override
  String get courierWaiting => 'En espera';

  @override
  String get courierDone => 'Listo';

  @override
  String get loadingJobs => 'Cargando trabajos';

  @override
  String get noJobsTitle => 'No hay trabajos aquí';

  @override
  String get noJobsMessage =>
      'Los trabajos nuevos aparecen aquí y recibes una notificación.';

  @override
  String get noWaitingTitle => 'No hay trabajos en espera';

  @override
  String get noWaitingOffDuty =>
      'Ponte en servicio para ver los trabajos en espera.';

  @override
  String get notCourierTitle => 'Para nuestros repartidores';

  @override
  String get notCourierMessage =>
      'Esta pantalla es para los repartidores de la empresa. Pide a la empresa que añada tu número.';

  @override
  String get customerView => 'Vista de cliente';

  @override
  String get sharingLocation =>
      'Mientras un paquete está en camino y esta pantalla está abierta, el cliente ve dónde estás.';

  @override
  String jobTitle(String reference) {
    return 'Trabajo $reference';
  }

  @override
  String jobCollect(String amount) {
    return 'Cobrar $amount';
  }

  @override
  String jobCollectBanner(String amount) {
    return 'Cobra $amount en efectivo en la entrega.';
  }

  @override
  String get jobPaidByCard => 'Pagado con tarjeta: no hay nada que cobrar.';

  @override
  String get jobPhonesAfterTaking =>
      'Los números se muestran cuando aceptas el trabajo.';

  @override
  String callSender(String name) {
    return 'Llamar a $name';
  }

  @override
  String callRecipient(String name) {
    return 'Llamar a $name';
  }

  @override
  String get jobTake => 'Aceptar este trabajo';

  @override
  String get jobTaken => 'Es tuyo. Ve a la recogida.';

  @override
  String get jobUpdated => 'Guardado. Se avisó al cliente.';

  @override
  String get deliveredDone => 'Entregado. ¡Bien hecho!';

  @override
  String get stepPickedUp => 'Ya lo recogí';

  @override
  String get stepOnTheWay => 'Voy en camino';

  @override
  String get stepDelivered => 'Entregado';

  @override
  String get stepFailed => 'No se pudo entregar';

  @override
  String get stepReleased => 'Devolver el trabajo';

  @override
  String get releaseConfirm =>
      '¿Devolver este trabajo? Lo tomará otro repartidor.';

  @override
  String get failReasonTitle => '¿Por qué no se pudo entregar?';

  @override
  String get failReasonHint => 'Por ejemplo: nadie respondió';

  @override
  String get failReasonSend => 'Enviar';

  @override
  String get courierMode => 'Modo repartidor';

  @override
  String get tabRestaurants => 'Restaurantes';

  @override
  String get tabFoodOrders => 'Mis pedidos';

  @override
  String get tabRestaurantDesk => 'Restaurante';

  @override
  String get restaurantMode => 'Modo restaurante';

  @override
  String get restaurantsSearchHint => 'Buscar restaurantes y platos';

  @override
  String get cuisineAll => 'Todo';

  @override
  String get loadingRestaurants => 'Cargando restaurantes';

  @override
  String get noRestaurantsTitle => 'Aún no hay restaurantes aquí';

  @override
  String get noRestaurantsMessage =>
      'Prueba otra búsqueda o cocina, o vuelve más tarde.';

  @override
  String get restaurantClosed => 'Cerrado';

  @override
  String restaurantOpensAt(String time) {
    return 'Abre $time';
  }

  @override
  String get restaurantBusy => 'Muy solicitado';

  @override
  String get restaurantNoDelivery => 'No entrega en tu zona';

  @override
  String restaurantMinutes(int minutes) {
    return '$minutes min';
  }

  @override
  String restaurantMinOrder(String amount) {
    return 'Mín. $amount';
  }

  @override
  String restaurantFee(String amount) {
    return 'Envío $amount';
  }

  @override
  String get dishSoldOut => 'Agotado';

  @override
  String get dishPopular => 'Popular';

  @override
  String get dishNote => 'Nota para la cocina (opcional)';

  @override
  String get foodAdded => 'Añadido a tu carrito.';

  @override
  String get cartReplaceTitle => '¿Empezar un carrito nuevo?';

  @override
  String cartReplaceMessage(String restaurant) {
    return 'Tu carrito tiene platos de $restaurant. Si añades este, se vaciará.';
  }

  @override
  String get cartReplaceYes => 'Empezar carrito nuevo';

  @override
  String foodViewCart(int count) {
    return 'Ver carrito ($count)';
  }

  @override
  String get foodCartTitle => 'Tu pedido';

  @override
  String get foodCartEmptyTitle => 'Tu carrito está vacío';

  @override
  String get foodCartEmptyMessage => 'Elige un restaurante y añade platos.';

  @override
  String get foodDeliverTo => 'Entregar en';

  @override
  String get foodSubtotal => 'Subtotal';

  @override
  String get foodDeliveryFee => 'A domicilio';

  @override
  String get foodTotal => 'Total';

  @override
  String get foodTotalMissing => 'Escribe la dirección para ver el total.';

  @override
  String get foodYourPhone => 'Tu número de teléfono, para el repartidor';

  @override
  String get foodPlaceOrder => 'Hacer pedido';

  @override
  String get foodSignInToOrder => 'Inicia sesión para pedir';

  @override
  String get foodFillAddress => 'Escribe la dirección de entrega.';

  @override
  String get foodFillPhone =>
      'Escribe tu número de teléfono para que el repartidor pueda llamarte.';

  @override
  String get foodOrderSent => 'Tu pedido se envió al restaurante.';

  @override
  String get foodOrderPaid => 'Pagado. Tu pedido llegó al restaurante.';

  @override
  String foodEta(int minutes) {
    return 'Unos $minutes min';
  }

  @override
  String get foodAwaitingPayment => 'Esperando el pago';

  @override
  String get foodPlaced => 'Enviado al restaurante';

  @override
  String get foodAccepted => 'En preparación';

  @override
  String get foodReady => 'Listo para el repartidor';

  @override
  String get foodPickedUp => 'Recogido';

  @override
  String get foodOnTheWay => 'En camino';

  @override
  String get foodDelivered => 'Entregado';

  @override
  String get foodRejected => 'No aceptado';

  @override
  String get foodCancelled => 'Cancelado';

  @override
  String get foodFailed => 'No se pudo entregar';

  @override
  String foodOrderHeading(String reference) {
    return 'Pedido $reference';
  }

  @override
  String foodReadyAt(String time) {
    return 'Listo hacia las $time';
  }

  @override
  String get rejectClosing => 'El restaurante está cerrando';

  @override
  String get rejectTooBusy => 'Demasiados pedidos ahora';

  @override
  String get rejectItemUnavailable => 'Algo no está disponible';

  @override
  String get rejectOther => 'Otro motivo';

  @override
  String get foodCancel => 'Cancelar pedido';

  @override
  String get foodCancelConfirm => '¿Cancelar este pedido?';

  @override
  String get foodCancelledToast => 'Pedido cancelado.';

  @override
  String get foodCallRestaurant => 'Llamar al restaurante';

  @override
  String get foodRestaurant => 'Restaurante';

  @override
  String get foodDishes => 'Platos';

  @override
  String get foodWaitingRestaurant =>
      'Esperando a que el restaurante lo acepte.';

  @override
  String get foodRateTitle => 'Califica tu pedido';

  @override
  String get rateRestaurant => 'El restaurante';

  @override
  String get rateCourier => 'El repartidor';

  @override
  String get rateComment => '¿Algo que añadir? (opcional)';

  @override
  String get rateSend => 'Enviar calificación';

  @override
  String get rateThanks => 'Gracias por calificar.';

  @override
  String get ratePickStars => 'Elige las estrellas del restaurante.';

  @override
  String foodRated(int stars) {
    return 'Le diste $stars de 5.';
  }

  @override
  String rateStar(int stars) {
    return '$stars estrellas';
  }

  @override
  String get loadingFoodOrders => 'Cargando tus pedidos';

  @override
  String get noFoodOrdersTitle => 'Aún no tienes pedidos';

  @override
  String get noFoodOrdersMessage => 'Aquí aparecen tus pedidos de comida.';

  @override
  String get foodOrderFood => 'Pedir comida';

  @override
  String get foodOrdersSignInTitle => 'Inicia sesión para ver tus pedidos';

  @override
  String get foodOrdersSignInMessage =>
      'Aquí aparecen tus pedidos y dónde están.';

  @override
  String get deskNew => 'Nuevos';

  @override
  String get deskPreparing => 'En preparación';

  @override
  String get deskDone => 'Terminados';

  @override
  String get deskAccepting => 'Recibiendo pedidos';

  @override
  String deskPausedUntil(String time) {
    return 'En pausa hasta las $time';
  }

  @override
  String get deskClosedHours => 'Cerrado según el horario';

  @override
  String deskToday(int count, String sales) {
    return 'Hoy: $count pedidos · $sales';
  }

  @override
  String get deskPause => 'Pausar pedidos nuevos';

  @override
  String get deskPauseFor => 'Pausar pedidos nuevos durante';

  @override
  String get deskOpenAgain => 'Volver a recibir pedidos';

  @override
  String get notRestaurantTitle => 'Para nuestros restaurantes';

  @override
  String get notRestaurantMessage =>
      'Esta pantalla es para el personal de los restaurantes para los que repartimos.';

  @override
  String get loadingRestaurantOrders => 'Cargando pedidos';

  @override
  String get noRestaurantOrdersTitle => 'No hay pedidos aquí';

  @override
  String get noRestaurantOrdersMessage =>
      'Los pedidos nuevos aparecen aquí al llegar.';

  @override
  String get deskAccept => 'Aceptar';

  @override
  String get deskAcceptTitle => '¿Listo en cuántos minutos?';

  @override
  String get deskAccepted => 'Aceptado. Se avisó al cliente.';

  @override
  String get deskReject => 'No puedo aceptarlo';

  @override
  String get deskRejectTitle => '¿Por qué no puedes aceptarlo?';

  @override
  String get deskRejectNote => 'Nota para el cliente (opcional)';

  @override
  String get deskRejected => 'Rechazado. Se avisó al cliente.';

  @override
  String get deskMarkReady => 'Listo para el repartidor';

  @override
  String get deskMarkedReady => 'Marcado como listo.';

  @override
  String get deskCustomer => 'Cliente';

  @override
  String get tabRide => 'Viaje';

  @override
  String get tabMyRides => 'Mis viajes';

  @override
  String get tabDriver => 'Conductor';

  @override
  String get rideWhereTo => '¿A dónde vas?';

  @override
  String get ridePickup => 'Origen';

  @override
  String get rideDropoff => 'Destino';

  @override
  String get rideMyLocation => 'Mi ubicación';

  @override
  String get rideWhen => 'Cuándo';

  @override
  String get rideNow => 'Ahora';

  @override
  String get rideLater => 'Más tarde';

  @override
  String rideScheduledFor(String time) {
    return 'Recogida a las $time';
  }

  @override
  String get rideChooseCar => 'Elige un vehículo';

  @override
  String get rideSignInForFares => 'Inicia sesión para ver las tarifas.';

  @override
  String get rideFillPlaces =>
      'Fija el origen y el destino con tu ubicación, un enlace de mapas o el mapa.';

  @override
  String rideTrip(String km, int minutes) {
    return '$km km · unos $minutes min';
  }

  @override
  String get rideMeteredNote => 'El taxímetro fija la tarifa final';

  @override
  String rideSeats(int seats) {
    String _temp0 = intl.Intl.pluralLogic(
      seats,
      locale: localeName,
      other: '$seats asientos',
      one: '$seats asiento',
    );
    return '$_temp0';
  }

  @override
  String ridePickupIn(int minutes) {
    return 'A $minutes min';
  }

  @override
  String get rideNoneNearby => 'No hay autos cerca ahora';

  @override
  String rideDiscount(String amount) {
    return 'Código promocional: $amount de descuento';
  }

  @override
  String ridePreviousFee(String amount) {
    return 'Incluye $amount de tu último viaje cancelado';
  }

  @override
  String get ridePromoCode => 'Código promocional (opcional)';

  @override
  String get rideNotes => 'Nota para el conductor';

  @override
  String get rideCardAfter => 'Pagas con tarjeta cuando termina el viaje.';

  @override
  String get rideRequest => 'Pedir un viaje';

  @override
  String get rideBook => 'Reservar el viaje';

  @override
  String get rideScheduled => 'Reservado';

  @override
  String get rideSearching => 'Buscando conductor';

  @override
  String get rideAccepted => 'Conductor en camino';

  @override
  String get rideArrived => 'El conductor ya llegó';

  @override
  String get rideInProgress => 'En camino';

  @override
  String get rideCompleted => 'Completado';

  @override
  String get rideCancelled => 'Cancelado';

  @override
  String get rideNoDriver => 'No se encontró conductor';

  @override
  String get rideSearchingHint =>
      'Estamos preguntando a los conductores más cercanos.';

  @override
  String get rideArrivedHint =>
      'Tu conductor te espera en el punto de recogida.';

  @override
  String get rideNoDriverHint =>
      'Ningún conductor lo aceptó. Vuelve a intentarlo en unos minutos.';

  @override
  String get rideTryAgain => 'Reintentar';

  @override
  String rideHeading(String reference) {
    return 'Viaje $reference';
  }

  @override
  String get ridePin => 'Tu código';

  @override
  String get ridePinHint => 'Dile este código a tu conductor al subir.';

  @override
  String get rideCall => 'Llamar';

  @override
  String rideDriverSeen(String time) {
    return 'Posición del conductor a las $time';
  }

  @override
  String get rideShare => 'Compartir el viaje';

  @override
  String rideShareText(String url) {
    return 'Sigue mi viaje: $url';
  }

  @override
  String get rideSos => 'Emergencia';

  @override
  String get rideSosTitle => 'Llamada de emergencia';

  @override
  String rideSosMessage(String number) {
    return '¿Llamar al $number? Úsalo solo en caso de emergencia.';
  }

  @override
  String get rideSosCall => 'Llamar ahora';

  @override
  String get rideCancel => 'Cancelar el viaje';

  @override
  String get rideCancelConfirm => '¿Por qué cancelas?';

  @override
  String rideCancelFeeNote(String fee, int minutes) {
    return 'Cancelar más de $minutes min después de que un conductor aceptó cuesta $fee, que se sumará a tu próximo viaje.';
  }

  @override
  String get rideReasonChangedPlans => 'Cambiaron mis planes';

  @override
  String get rideReasonDriverLate => 'El conductor tarda demasiado';

  @override
  String get rideReasonDriverAsked => 'El conductor me pidió cancelar';

  @override
  String get rideReasonWrongPlace => 'Punto de recogida equivocado';

  @override
  String get rideReasonOther => 'Otro motivo';

  @override
  String get rideCancelledToast => 'Viaje cancelado.';

  @override
  String rideCancelledFee(String fee) {
    return 'Viaje cancelado. Se sumarán $fee a tu próximo viaje.';
  }

  @override
  String get rideCancelledByYou => 'Lo cancelaste tú';

  @override
  String get rideCancelledByCompany => 'Cancelado por la empresa';

  @override
  String rideFeeCharged(String fee) {
    return 'Cargo: $fee';
  }

  @override
  String get rideFare => 'Tarifa';

  @override
  String get rideFareEstimate => 'Tarifa estimada';

  @override
  String get ridePaid => 'Pagado. Gracias.';

  @override
  String get rideRateTitle => '¿Qué tal tu conductor?';

  @override
  String rideRated(int stars) {
    return 'Le diste $stars de 5 a tu conductor.';
  }

  @override
  String get myRidesSignInTitle => 'Inicia sesión para ver tus viajes';

  @override
  String get myRidesSignInMessage => 'Aquí aparecen tus viajes y sus recibos.';

  @override
  String get loadingRides => 'Cargando los viajes';

  @override
  String get noRidesTitle => 'Aún no hay viajes';

  @override
  String get noRidesMessage => '¿A dónde quieres ir?';

  @override
  String get driverTitle => 'Conductor';

  @override
  String get riderView => 'Vista de pasajero';

  @override
  String get driverMode => 'Modo conductor';

  @override
  String get notDriverTitle => 'Para nuestros conductores';

  @override
  String get notDriverMessage =>
      'Esta pantalla es para los conductores de la empresa. Pide a la empresa que añada tu número.';

  @override
  String get driverOnline => 'En línea';

  @override
  String get driverOfflineHint => 'Conéctate para recibir viajes.';

  @override
  String driverToday(int rides, String earned) {
    String _temp0 = intl.Intl.pluralLogic(
      rides,
      locale: localeName,
      other: '$rides viajes hoy · $earned',
      one: '$rides viaje hoy · $earned',
      zero: 'Aún no hay viajes hoy',
    );
    return '$_temp0';
  }

  @override
  String get driverWaiting =>
      'Esperando un viaje. Deja esta pantalla abierta: tu posición se comparte mientras estés en línea.';

  @override
  String get driverSharing =>
      'Mientras estés en línea y esta pantalla esté abierta, tu posición se comparte con la empresa y tu pasajero.';

  @override
  String get driverOffer => 'Nuevo viaje';

  @override
  String driverSecondsLeft(int seconds) {
    return '$seconds s';
  }

  @override
  String driverPickupKm(String km) {
    return '$km km hasta la recogida';
  }

  @override
  String get driverAccept => 'Aceptar';

  @override
  String get driverDecline => 'Rechazar';

  @override
  String get driverOpenRide => 'Abrir mi viaje actual';

  @override
  String get driverCurrent => 'Actual';

  @override
  String get driverDone => 'Terminados';

  @override
  String get driverEarnings => 'Ganancias';

  @override
  String get driverNoRides => 'No hay viajes aquí';

  @override
  String get driverNoRidesMessage => 'Aquí aparecen los viajes que hagas.';

  @override
  String get earningsToday => 'Hoy';

  @override
  String get earningsWeek => 'Esta semana';

  @override
  String get earningsMonth => 'Este mes';

  @override
  String get earningsRides => 'Viajes';

  @override
  String get earningsFares => 'Tarifas';

  @override
  String get earningsCash => 'Efectivo cobrado';

  @override
  String get earningsCompany => 'Parte de la empresa';

  @override
  String get earningsEarned => 'Ganaste';

  @override
  String earningsRidesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count viajes',
      one: '$count viaje',
    );
    return '$_temp0';
  }

  @override
  String get driverArrived => 'Ya llegué';

  @override
  String get driverStart => 'Iniciar el viaje';

  @override
  String get driverEnd => 'Finalizar el viaje';

  @override
  String driverWaitingSince(String time) {
    return 'Esperando desde las $time';
  }

  @override
  String driverCollect(String amount) {
    return 'Cobra $amount en efectivo.';
  }

  @override
  String get driverCardRide => 'El pasajero paga con tarjeta en la app.';

  @override
  String get driverRider => 'Pasajero';

  @override
  String get driverPinTitle => 'Código del pasajero';

  @override
  String get driverPinHint =>
      'Pide al pasajero el código de 4 dígitos de su app.';

  @override
  String get driverCancelTitle => '¿Cancelar este viaje?';

  @override
  String driverNoShowAfter(int minutes) {
    return 'Si el pasajero no llega, puedes cancelar $minutes min después de tu llegada. Si no, el viaje pasará a otro conductor.';
  }

  @override
  String get driverCancelNoShowHint =>
      'El pasajero no se presentó: se le cobra la tarifa de cancelación de la empresa.';

  @override
  String get driverCantMakeIt => 'No puedo ir';

  @override
  String get driverNoShow => 'El pasajero no llegó';

  @override
  String get ridePayCash => 'Efectivo al conductor';

  @override
  String get teachersTitle => 'Profesores';

  @override
  String get teachersSearch => 'Buscar profesores o materias';

  @override
  String get teachersEmpty => 'Aún no hay profesores aquí';

  @override
  String get teachersAllSubjects => 'Todo';

  @override
  String get teacherFeatured => 'Destacado';

  @override
  String teacherCourseCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count cursos',
      one: '$count curso',
      zero: 'Aún no hay cursos',
    );
    return '$_temp0';
  }

  @override
  String teacherStudentCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count estudiantes',
      one: '$count estudiante',
    );
    return '$_temp0';
  }

  @override
  String teacherFollowerCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count seguidores',
      one: '$count seguidor',
    );
    return '$_temp0';
  }

  @override
  String get teacherFollow => 'Seguir';

  @override
  String get teacherFollowing => 'Siguiendo';

  @override
  String teacherFollowed(String name) {
    return 'Te avisaremos cuando $name publique un curso nuevo.';
  }

  @override
  String teacherCoursesTitle(String name) {
    return 'Cursos de $name';
  }

  @override
  String teacherRate(String name) {
    return 'Calificar a $name';
  }

  @override
  String get teacherRateHint => 'Únete a uno de sus cursos para calificar.';

  @override
  String teacherRated(String name) {
    return '¡Gracias por calificar a $name!';
  }

  @override
  String get teacherYourRating => 'Tu calificación';

  @override
  String get teachersSeeAll => 'Ver todos los profesores';

  @override
  String get teachHere => 'Enseña aquí';

  @override
  String get teachIntro =>
      'Cuéntale a la academia quién eres y qué enseñarías. Su respuesta aparecerá aquí.';

  @override
  String get teachName => 'Tu nombre';

  @override
  String get teachBio => 'Sobre ti';

  @override
  String get teachBioHint => 'Tu experiencia y qué enseñarías';

  @override
  String get teachSubjects => 'Materias';

  @override
  String get teachSubjectsHint => 'Separadas por comas, como Árabe, Gramática';

  @override
  String get teachSend => 'Enviar postulación';

  @override
  String get teachPending =>
      'Tu postulación se envió. La academia responderá aquí.';

  @override
  String get teachApproved =>
      'Eres uno de los profesores de la academia. Abre la pestaña Profesor.';

  @override
  String get teachDeclined => 'La academia rechazó tu postulación.';

  @override
  String teachNote(String note) {
    return 'Nota de la academia: $note';
  }

  @override
  String get teachApplyAgain => 'Postular de nuevo';

  @override
  String get tabTeacher => 'Profesor';

  @override
  String teacherShare(String percent) {
    return 'Tu parte: $percent %';
  }

  @override
  String get teacherTabCourses => 'Cursos';

  @override
  String get teacherTabQuestions => 'Preguntas';

  @override
  String get teacherTabEarnings => 'Ganancias';

  @override
  String get teacherNewCourse => 'Nuevo curso';

  @override
  String get teacherNoCourses =>
      'Crea tu primer curso, añade sus lecciones y envíalo a la academia para su revisión.';

  @override
  String get stageDraft => 'Borrador';

  @override
  String get stageInReview => 'En la academia';

  @override
  String get stageReturned => 'Requiere cambios';

  @override
  String get stagePublished => 'Publicado';

  @override
  String get stageHidden => 'Oculto';

  @override
  String get courseFieldTitle => 'Título';

  @override
  String get courseFieldDescription => 'Descripción';

  @override
  String courseFieldPrice(String currency) {
    return 'Precio ($currency)';
  }

  @override
  String get courseFieldPriceHint => '0 para un curso gratis';

  @override
  String get courseFieldLevel => 'Nivel';

  @override
  String get levelBeginner => 'Principiante';

  @override
  String get levelIntermediate => 'Intermedio';

  @override
  String get levelAdvanced => 'Avanzado';

  @override
  String get courseFieldCategory => 'Categoría';

  @override
  String get courseNoCategory => 'Ninguno';

  @override
  String get courseCreate => 'Crear curso';

  @override
  String get courseSave => 'Guardar cambios';

  @override
  String get courseEditDetails => 'Editar datos';

  @override
  String get courseAddSection => 'Añadir una sección';

  @override
  String get courseSectionTitle => 'Título de la sección';

  @override
  String get courseAddLesson => 'Añadir una lección';

  @override
  String get lessonFieldTitle => 'Título de la lección';

  @override
  String get lessonFieldText => 'Texto (opcional)';

  @override
  String get lessonFieldVideo =>
      'Dirección del video (YouTube, Vimeo o un enlace)';

  @override
  String get lessonPickFile => 'Subir un video o PDF';

  @override
  String lessonUploading(int percent) {
    return 'Subiendo… $percent %';
  }

  @override
  String get lessonFieldMinutes => 'Duración en minutos (opcional)';

  @override
  String get lessonFieldPreview =>
      'Vista previa gratis: se abre sin inscribirse';

  @override
  String get lessonNeedsContent => 'Añade un video, un PDF o algo de texto.';

  @override
  String get lessonFileTooBig => 'Este archivo es demasiado grande.';

  @override
  String get lessonFileType => 'Elige un video MP4, MOV o WebM, o un PDF.';

  @override
  String get lessonKindVideo => 'Video';

  @override
  String get lessonKindPdf => 'PDF';

  @override
  String get lessonKindText => 'Texto';

  @override
  String get lessonRemove => 'Quitar la lección';

  @override
  String get courseSendForReview => 'Enviar a revisión';

  @override
  String get courseSentForReview =>
      'Enviado. La academia lo publicará o te dirá qué cambiar.';

  @override
  String get courseInReviewNote => 'La academia está revisando este curso.';

  @override
  String get coursePublishedNote =>
      'Los estudiantes ven este curso. Las lecciones nuevas se publican al instante.';

  @override
  String get teacherNoQuestions => 'Tus estudiantes aún no tienen preguntas.';

  @override
  String get questionWaiting => 'Pendientes de ti';

  @override
  String get questionAnswered => 'Respondidas';

  @override
  String get periodLastMonth => 'Mes pasado';

  @override
  String get periodYear => 'Este año';

  @override
  String teacherSold(int count, String amount) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count vendidos · $amount',
      one: '$count vendido · $amount',
      zero: 'Nada vendido',
    );
    return '$_temp0';
  }

  @override
  String teacherRefunds(String amount) {
    return 'Reembolsos: $amount';
  }

  @override
  String get teacherEarned => 'Tu parte';

  @override
  String get teacherPaidBy =>
      'Ventas en la página de pago de la academia, menos reembolsos. La academia te paga.';

  @override
  String get teacherEditProfile => 'Editar tu perfil';

  @override
  String get teacherProfileSaved => 'Guardado.';

  @override
  String get tabSchool => 'Escuela';

  @override
  String get tabClassroom => 'Aula';

  @override
  String get schoolSignInTitle => 'Inicia sesión para ver tu escuela';

  @override
  String get schoolSignInMessage =>
      'Usa el número de teléfono que diste a la escuela. Los padres ven a cada uno de sus hijos.';

  @override
  String get schoolNotMemberTitle =>
      'Este número no está en la lista de la escuela';

  @override
  String get schoolNotMemberMessage =>
      'Pide a la escuela que añada el número con el que iniciaste sesión y vuelve a abrir esta pestaña.';

  @override
  String get schoolNoStudents => 'Aún no hay alumnos';

  @override
  String get schoolNoStudentsMessage =>
      'Pide a la escuela que vincule a tus hijos con tu número.';

  @override
  String get schoolForWorkersTitle => 'Esta pestaña es para alumnos y padres';

  @override
  String get schoolForStaffMessage =>
      'Lo que necesitas en el trabajo está en la pestaña Personal: registrar entrada y salida, tus permisos, las noticias del personal, el calendario y la biblioteca.';

  @override
  String get schoolForTeachersMessage =>
      'Lo que necesitas en el trabajo está en la pestaña Aula: tus clases, registrar entrada y salida, el calendario y los exámenes.';

  @override
  String get schoolOpenStaff => 'Abrir Personal';

  @override
  String get schoolOpenClassroom => 'Abrir Aula';

  @override
  String get schoolToday => 'Hoy';

  @override
  String schoolTodayDay(String day) {
    return 'Hoy, $day';
  }

  @override
  String get schoolNoLessonsToday => 'Hoy no hay clases.';

  @override
  String get schoolEverything => 'Tu escuela';

  @override
  String get schoolHomework => 'Tareas';

  @override
  String get schoolGrades => 'Notas';

  @override
  String get schoolAttendance => 'Asistencia';

  @override
  String get schoolTimetable => 'Horario';

  @override
  String get schoolFees => 'Cuotas';

  @override
  String get schoolNews => 'Noticias de la escuela';

  @override
  String get schoolNoNews => 'Aún no hay noticias.';

  @override
  String schoolRoom(String room) {
    return 'Aula $room';
  }

  @override
  String get schoolNoTimetable => 'Aún no hay horario';

  @override
  String get schoolNoTimetableMessage =>
      'La escuela añade las clases de la semana y aparecen aquí.';

  @override
  String feesDue(String amount) {
    return 'A pagar: $amount';
  }

  @override
  String get homeworkDue => 'Por hacer';

  @override
  String get homeworkDone => 'Hechas';

  @override
  String get homeworkNoneDue => 'Nada pendiente. ¡Bien hecho!';

  @override
  String get homeworkNoneDone => 'Aún no hay tareas aquí.';

  @override
  String homeworkDueOn(String date) {
    return 'Para el $date';
  }

  @override
  String get homeworkHandedIn => 'Entregada';

  @override
  String get homeworkLate => 'Entregada con retraso';

  @override
  String get homeworkYourWork => 'Lo entregado';

  @override
  String get homeworkMark => 'Nota';

  @override
  String get homeworkAnswer => 'Tu respuesta';

  @override
  String get homeworkAddPhoto => 'Tomar una foto';

  @override
  String get homeworkAddFile => 'Añadir un PDF o una imagen';

  @override
  String get homeworkRemoveFile => 'Quitar el archivo';

  @override
  String get homeworkFileType => 'Envía una foto (JPEG, PNG o WebP) o un PDF.';

  @override
  String get homeworkFileTooBig =>
      'Este archivo es demasiado grande: fotos de hasta 20 MB y PDF de hasta 200 MB.';

  @override
  String get homeworkNeedsSomething =>
      'Escribe tu respuesta o añade una foto o un PDF.';

  @override
  String get homeworkSend => 'Entregar';

  @override
  String get homeworkSendAgain => 'Entregar de nuevo';

  @override
  String get homeworkSent => 'Entregada. Tu profesor ya puede verla.';

  @override
  String get gradesNone => 'Aún no hay notas';

  @override
  String get gradesNoneMessage =>
      'Las puntuaciones aparecen aquí cuando los profesores las registran.';

  @override
  String get gradesComing => 'Próximamente';

  @override
  String get assessmentExam => 'Examen';

  @override
  String get assessmentQuiz => 'Cuestionario';

  @override
  String get assessmentAssignment => 'Tarea';

  @override
  String attendanceSince(String date) {
    return 'Desde el $date';
  }

  @override
  String get attendanceNone => 'Sin faltas ni retrasos. ¡Sigue así!';

  @override
  String get attendancePresent => 'Presente';

  @override
  String get attendanceAbsent => 'Ausente';

  @override
  String get attendanceLate => 'Con retraso';

  @override
  String get attendanceExcused => 'Justificada';

  @override
  String get feesNone => 'Sin cuotas';

  @override
  String get feesNoneMessage =>
      'Aquí aparecen las cuotas que añade la escuela, con un recibo por cada pago.';

  @override
  String get feesStillDue => 'Aún por pagar';

  @override
  String get feesPayAtSchool =>
      'Paga en la escuela; el pago aparecerá aquí con su recibo.';

  @override
  String get feeDue => 'Pendiente';

  @override
  String feeDueOn(String date) {
    return 'Pagar antes del $date';
  }

  @override
  String get feePaid => 'De pago';

  @override
  String feePaidOn(String date) {
    return 'Pagado el $date';
  }

  @override
  String feePay(String amount) {
    return 'Pagar $amount';
  }

  @override
  String get feePaidThanks => 'Pagado. Aquí está el recibo.';

  @override
  String get feeReceipt => 'Recibo';

  @override
  String get classroomNotTeacher => 'Para los profesores de la escuela';

  @override
  String get classroomNotTeacherMessage =>
      'La escuela añade los números de sus profesores; inician sesión con ellos y sus clases aparecen aquí.';

  @override
  String get classroomClasses => 'Tus clases';

  @override
  String get classroomNoClasses =>
      'Aún no tienes clases: la escuela te añade a su horario.';

  @override
  String get classroomYourClass => 'Tu clase';

  @override
  String classroomStudents(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count alumnos',
      one: '$count alumno',
    );
    return '$_temp0';
  }

  @override
  String get classroomTakeAttendance => 'Asistencia';

  @override
  String get classroomWrite => 'Escribir a la clase';

  @override
  String classroomWriteTo(String name) {
    return 'Escribir a $name';
  }

  @override
  String get classroomAssessments => 'Exámenes y notas';

  @override
  String get classroomGiveHomework => 'Asignar tarea';

  @override
  String get classroomNoHomework => 'Aún no se han asignado tareas.';

  @override
  String get classroomNewAssessment => 'Nuevo examen o cuestionario';

  @override
  String get classroomNoAssessments => 'Aún no hay exámenes ni cuestionarios.';

  @override
  String classroomHandedIn(int done, int total, int marked) {
    return '$done de $total entregadas · $marked calificadas';
  }

  @override
  String classroomScored(int count, String max) {
    return '$count calificados · sobre $max';
  }

  @override
  String classroomOutOf(String max) {
    return 'sobre $max';
  }

  @override
  String get classroomSubject => 'Materia';

  @override
  String get classroomTitle => 'Título';

  @override
  String get classroomInstructions => 'Instrucciones (opcional)';

  @override
  String get classroomDue => 'Fecha límite';

  @override
  String get classroomDate => 'Fecha';

  @override
  String get classroomChooseDay => 'Elegir';

  @override
  String get classroomFullMark => 'Puntuación máxima';

  @override
  String get classroomGive => 'Asignar';

  @override
  String get classroomAdd => 'Añadir';

  @override
  String get classroomHomeworkMissing =>
      'Elige la materia, escribe un título y elige la fecha límite.';

  @override
  String get classroomHomeworkGiven =>
      'Asignada. Se avisó a la clase y a sus familias.';

  @override
  String get classroomAssessmentMissing =>
      'Elige la materia y escribe el título, la puntuación máxima y la fecha.';

  @override
  String get classroomMessage => 'Mensaje';

  @override
  String get classroomMessageMissing => 'Escribe un título y el mensaje.';

  @override
  String get classroomMessageSent => 'Enviado a la clase y a sus familias.';

  @override
  String classroomAttendanceOf(String name) {
    return 'Asistencia: $name';
  }

  @override
  String get classroomNotTaken =>
      'Aún sin pasar lista: todos figuran presentes hasta que lo cambies.';

  @override
  String get classroomNoStudents => 'Aún no hay alumnos en esta clase.';

  @override
  String get classroomSaveAttendance => 'Guardar asistencia';

  @override
  String get classroomAttendanceSaved =>
      'Guardado. Se avisó a las familias de quienes faltaron o llegaron tarde.';

  @override
  String get classroomNotHandedIn => 'No entregada';

  @override
  String get classroomMarkHint => 'Como 9/10, A o Excelente';

  @override
  String get classroomFeedback => 'Comentarios (opcional)';

  @override
  String get classroomMarkMissing => 'Escribe la nota.';

  @override
  String get classroomSaveScores => 'Guardar notas';

  @override
  String get classroomScoresSaved =>
      'Guardado. Se avisó a alumnos y familias de las nuevas notas.';

  @override
  String classroomScoreRange(String max) {
    return 'La nota va de 0 a $max.';
  }

  @override
  String taxiNearby(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count taxis cerca de ti',
      one: '$count taxi cerca de ti',
      zero: 'No hay taxis libres cerca',
    );
    return '$_temp0';
  }

  @override
  String taxiNearest(int minutes) {
    return 'el más cercano a $minutes min';
  }

  @override
  String get taxiWhereFrom => '¿Desde dónde?';

  @override
  String taxiFrom(String place) {
    return 'Desde: $place';
  }

  @override
  String taxiTo(String place) {
    return 'A: $place';
  }

  @override
  String taxiRequestType(String type) {
    return 'Pedir $type';
  }

  @override
  String taxiArrivingIn(int minutes) {
    return 'Llega en $minutes min';
  }

  @override
  String get taxiLive => 'En directo';

  @override
  String get taxiAvailable => 'Disponible para solicitudes';

  @override
  String get taxiSearchHint => 'Buscar un lugar';

  @override
  String get taxiSearchNone =>
      'No se encontraron lugares. Prueba con otras palabras.';

  @override
  String get taxiChooseOnMap => 'Elegir en el mapa';

  @override
  String get taxiOnMap => 'Marcado en el mapa';

  @override
  String get taxiPlaceFailed => 'Este lugar no se puede usar. Elige otro.';

  @override
  String get assignmentTitle => 'Tarea';

  @override
  String assignmentOutOf(int points) {
    return 'Sobre $points puntos';
  }

  @override
  String assignmentPassScore(int points) {
    return 'Puntuación para aprobar: $points';
  }

  @override
  String get assignmentWaiting =>
      'Entregado. Esperando la nota de tu profesor.';

  @override
  String get assignmentReturned =>
      'Tu profesor lo devolvió. Cámbialo y entrégalo de nuevo.';

  @override
  String assignmentGraded(int score, int max) {
    return 'Calificado: $score de $max';
  }

  @override
  String get assignmentBelowPass => 'Por debajo de la nota para aprobar.';

  @override
  String get assignmentFeedback => 'Comentario de tu profesor';

  @override
  String get liveClass => 'Clase en directo';

  @override
  String get liveClasses => 'Clases en directo';

  @override
  String get liveUpcoming => 'Próximas';

  @override
  String get livePast => 'Anteriores';

  @override
  String get liveNow => 'Ahora';

  @override
  String get liveEnded => 'Esta clase en directo ya terminó.';

  @override
  String get liveJoin => 'Unirse a la clase en directo';

  @override
  String get liveJoinSoon =>
      'Puedes unirte desde 15 minutos antes de que empiece.';

  @override
  String get liveStartsSoon => 'Empieza pronto. Ya puedes unirte.';

  @override
  String get liveRecording => 'Ver la grabación';

  @override
  String get liveNone => 'No hay clases en directo próximas.';

  @override
  String get liveNonePast => 'Aún no hay clases en directo anteriores.';

  @override
  String get lockedPreviousNotDone =>
      'Primero termina lo que va antes en el curso.';

  @override
  String get lockedAccessEnded => 'Tu acceso a este curso terminó.';

  @override
  String get afterPrevious => 'Después del anterior';

  @override
  String get shortAnswerHint => 'Escribe tu respuesta';

  @override
  String get quizReviewTitle => 'Tus respuestas';

  @override
  String quizReviewYours(String answer) {
    return 'Tu respuesta: $answer';
  }

  @override
  String quizReviewRight(String answer) {
    return 'Respuesta correcta: $answer';
  }

  @override
  String get quizReviewNone => 'Sin respuesta';

  @override
  String get quizReviewCorrect => 'Correcta';

  @override
  String get quizReviewWrong => 'Incorrecta';

  @override
  String get mapNotShown => 'Mapa no disponible';

  @override
  String get placesHome => 'Casa';

  @override
  String get placesWork => 'Trabajo';

  @override
  String get placesAddHome => 'Añadir casa';

  @override
  String get placesAddWork => 'Añadir trabajo';

  @override
  String get placesSetHome => 'Fijar tu casa';

  @override
  String get placesSetWork => 'Fijar tu trabajo';

  @override
  String get placesRecent => 'Recientes';

  @override
  String get placesNoSearch =>
      'Elige un lugar guardado, tu posición o un enlace de mapas.';

  @override
  String get placeFromLink => 'Desde un enlace de mapas';

  @override
  String get rideAdjustPickup => 'Ajustar la recogida en el mapa';

  @override
  String get rideConfirmPickup => 'Confirmar recogida';

  @override
  String get rideMovePin => 'Mueve el mapa a tu punto de recogida';

  @override
  String rideCarsNearby(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count autos cerca de ti',
      one: '$count auto cerca de ti',
      zero: 'No hay autos libres cerca',
    );
    return '$_temp0';
  }

  @override
  String taxiDropoffIn(int minutes) {
    return 'En el destino en $minutes min';
  }

  @override
  String get rideReceipt => 'Recibo';

  @override
  String get navigateWith => 'Navegar con';

  @override
  String get navigateButton => 'Navegar';

  @override
  String get navigateToPickup => 'Ir al punto de recogida';

  @override
  String get navigateToDropoff => 'Ir al destino';

  @override
  String trackingOnTheWayFrom(String place) {
    return 'En camino desde $place hacia ti';
  }

  @override
  String trackingArrivesIn(int minutes) {
    return 'Llega en unos $minutes min';
  }

  @override
  String get certificatePdf => 'Descargar el PDF';

  @override
  String get certificateShare => 'Compartir el certificado';

  @override
  String certificateShareText(String course, String url) {
    return 'Mi certificado de $course: $url';
  }

  @override
  String cohortStarts(String cohort, String date) {
    return '$cohort · empieza el $date';
  }

  @override
  String get teacherTabGrading => 'Calificaciones';

  @override
  String get gradingToGrade => 'Por calificar';

  @override
  String get gradingGraded => 'Calificados';

  @override
  String get gradingNone => 'Nada por calificar. ¡Bien hecho!';

  @override
  String get gradingNoneGraded => 'Aún no hay nada calificado.';

  @override
  String get gradingSentBackLabel => 'Devuelto';

  @override
  String gradingScore(int max) {
    return 'Nota (sobre $max)';
  }

  @override
  String get gradingNote => 'Comentario para el estudiante';

  @override
  String get gradingSave => 'Guardar la nota';

  @override
  String get gradingSendBack => 'Devolver para otro intento';

  @override
  String get gradingSaved => 'Calificado. Tu estudiante lo ve en la app.';

  @override
  String get gradingSentBack => 'Devuelto a tu estudiante.';

  @override
  String get gradingNeedsNote =>
      'Escribe qué debe cambiar antes de devolverlo.';

  @override
  String gradingScoreRange(int max) {
    return 'Escribe una nota de 0 a $max.';
  }

  @override
  String get reportCard => 'Boletín de notas';

  @override
  String reportPeriod(String from, String to) {
    return 'Del $from al $to';
  }

  @override
  String get reportOverall => 'Promedio general';

  @override
  String reportAttendance(int present, int absent, int late, int excused) {
    return 'Asistencia: $present presentes, $absent ausencias, $late retrasos, $excused justificadas.';
  }

  @override
  String get reportCardNone => 'Aún no hay notas en este periodo.';

  @override
  String get classGradebook => 'Libro de calificaciones';

  @override
  String get gradebookNone => 'Aún no hay alumnos en esta clase.';

  @override
  String get gradebookStudent => 'Alumno';

  @override
  String get gradebookAbsent => 'Ausente';

  @override
  String get liveCalendar => 'Calendario';

  @override
  String get liveNoneThisDay => 'No hay clases en directo este día.';

  @override
  String liveClassesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count clases en directo',
      one: '$count clase en directo',
    );
    return '$_temp0';
  }

  @override
  String get calendarPrevious => 'Mes anterior';

  @override
  String get calendarNext => 'Mes siguiente';

  @override
  String couponSaves(String discount, String total) {
    return '$discount de descuento: pagas $total.';
  }

  @override
  String get couponContinue => 'Continuar con el cupón';

  @override
  String get couponWithout => 'Continuar sin cupón';

  @override
  String get schoolCalendar => 'Calendario';

  @override
  String get schoolExams => 'Exámenes';

  @override
  String get schoolBehaviour => 'Conducta';

  @override
  String get calendarMonth => 'Mes';

  @override
  String get calendarList => 'Lista';

  @override
  String get calendarNothingThisDay => 'Nada este día';

  @override
  String get calendarNothingAhead =>
      'Nada en el calendario en las próximas semanas';

  @override
  String get calendarAllDay => 'Todo el día';

  @override
  String get calendarDayOff => 'Sin clases';

  @override
  String get calendarExamDays => 'Días de examen';

  @override
  String get calendarExam => 'Examen';

  @override
  String get calendarStaffOnly => 'Personal';

  @override
  String calendarDays(String from, String to) {
    return 'Del $from al $to';
  }

  @override
  String calendarItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count elementos',
      one: '$count elemento',
    );
    return '$_temp0';
  }

  @override
  String get examsComing => 'Próximos';

  @override
  String get examsDone => 'Pasados';

  @override
  String get examsNone => 'Aún no hay exámenes en el horario';

  @override
  String get examsNoneMessage =>
      'La escuela publica aquí el horario de exámenes.';

  @override
  String examTime(String starts, String ends, int minutes) {
    return '$starts–$ends · $minutes min';
  }

  @override
  String get behaviourPoints => 'Puntos';

  @override
  String get behaviourMerits => 'Méritos';

  @override
  String get behaviourNotes => 'Observaciones';

  @override
  String get behaviourNone => 'Aún no hay méritos ni observaciones';

  @override
  String get behaviourFromSchool => 'De la escuela';

  @override
  String behaviourPointsValue(String points) {
    return '$points puntos';
  }

  @override
  String get behaviourWrite => 'Escribir un mérito o una observación';

  @override
  String behaviourFor(String name) {
    return 'Para $name';
  }

  @override
  String get behaviourCategory => 'Categoría';

  @override
  String get behaviourNoteHint => 'Una nota para la familia (opcional)';

  @override
  String get behaviourSaved => 'Guardado. La familia lo ve en la app.';

  @override
  String get behaviourChooseCategory => 'Elige una categoría';

  @override
  String get behaviourTakeBack => 'Retirar';

  @override
  String get behaviourTakenBack => 'Retirado';

  @override
  String get behaviourLatest => 'Lo último';

  @override
  String get behaviourNoCategories =>
      'La escuela aún no definió categorías de conducta';

  @override
  String classroomDayOff(String title) {
    return 'Sin clases: $title. Este día no se avisa a nadie de ausencias.';
  }

  @override
  String get schoolBus => 'Autobús escolar';

  @override
  String get busMorningTrip => 'Viaje de la mañana';

  @override
  String get busAfternoonTrip => 'Viaje de la tarde';

  @override
  String busRouteLine(String route, String plate) {
    return '$route · $plate';
  }

  @override
  String busYourStop(String stop, String time) {
    return 'Parada: $stop a las $time';
  }

  @override
  String get busNotStarted => 'El autobús aún no ha salido.';

  @override
  String get busOnTheWay => 'En camino';

  @override
  String busEtaMinutes(int minutes, String stop) {
    return 'Unos $minutes min hasta $stop';
  }

  @override
  String get busWaitingPosition => 'Esperando la posición del autobús…';

  @override
  String get busEnded => 'Este viaje terminó.';

  @override
  String busOnSince(String time) {
    return 'En el autobús desde las $time';
  }

  @override
  String busGotOffAt(String time) {
    return 'Bajó a las $time';
  }

  @override
  String get busAbsentToday => 'Marcado como ausente en este viaje';

  @override
  String busNoTrips(String name) {
    return 'Sin autobús para $name';
  }

  @override
  String busNoTripsMessage(String name) {
    return 'La escuela aún no asignó a $name a una ruta de autobús.';
  }

  @override
  String get busStops => 'Paradas';

  @override
  String get busDutyTitle => 'Turno de autobús';

  @override
  String get busDutySubtitle => 'Tus rutas y los viajes de hoy';

  @override
  String get busDriver => 'Conductor';

  @override
  String get busSupervisor => 'Supervisor';

  @override
  String busStudents(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count alumnos',
      one: '$count alumno',
    );
    return '$_temp0';
  }

  @override
  String get busStart => 'Iniciar';

  @override
  String get busOpenTrip => 'Abrir';

  @override
  String get busDone => 'Terminada';

  @override
  String get busWaitingDriver => 'El conductor inicia este viaje.';

  @override
  String get busNoRoutes => 'No hay rutas de autobús';

  @override
  String get busNoRoutesMessage =>
      'No conduces ni supervisas ningún autobús de la escuela.';

  @override
  String get busSharing =>
      'Tu teléfono comparte la posición del autobús mientras esta pantalla está abierta.';

  @override
  String get busLocationOff =>
      'Activa la ubicación para que las familias vean el autobús.';

  @override
  String get busMarkOn => 'Subió';

  @override
  String get busMarkOff => 'Bajó';

  @override
  String get busMarkAbsent => 'Ausente';

  @override
  String busCounts(int boarded, int off, int absent, int riders) {
    return '$boarded a bordo · $off bajaron · $absent ausentes · $riders en total';
  }

  @override
  String get busEndTrip => 'Terminar el viaje';

  @override
  String get busEndTitle => '¿Terminar el viaje?';

  @override
  String get busEndMessage =>
      'Las familias dejarán de ver el autobús en el mapa.';

  @override
  String busTripTitle(String route, String trip) {
    return '$route · $trip';
  }

  @override
  String get libraryTitle => 'Biblioteca';

  @override
  String get librarySearchHint => 'Título, autor o ISBN';

  @override
  String get libraryAll => 'Todo';

  @override
  String libraryAvailable(int count) {
    return '$count en el estante';
  }

  @override
  String get libraryAllOut => 'Todos los ejemplares están prestados';

  @override
  String get libraryEbook => 'Libro electrónico';

  @override
  String get libraryNoBooks => 'No se encontraron libros';

  @override
  String get libraryNoBooksMessage =>
      'Prueba con otro título, autor o categoría.';

  @override
  String get libraryBorrowed => 'Libros prestados';

  @override
  String libraryShelf(String shelf) {
    return 'Estante $shelf';
  }

  @override
  String libraryCopies(int available, int copies) {
    return '$available de $copies en el estante';
  }

  @override
  String get libraryRead => 'Leer el libro electrónico';

  @override
  String get libraryReserve => 'Reservar';

  @override
  String get libraryReserveFor => 'Reservar para';

  @override
  String libraryReservedReady(String date) {
    return 'Te lo guardamos en la biblioteca hasta el $date.';
  }

  @override
  String get libraryReservedWaiting =>
      'Reservado. Te avisaremos cuando haya un ejemplar para ti.';

  @override
  String libraryHoldReady(String name, String date) {
    return 'Reservado para $name hasta el $date';
  }

  @override
  String libraryHoldWaiting(String name) {
    return '$name espera un ejemplar';
  }

  @override
  String get libraryCancelHold => 'Cancelar la reserva';

  @override
  String get libraryOutNow => 'En préstamo';

  @override
  String libraryDue(String date) {
    return 'Devolver el $date';
  }

  @override
  String libraryOverdue(String date) {
    return 'Atrasado desde el $date';
  }

  @override
  String get libraryReservedSection => 'Reservados';

  @override
  String get libraryReturned => 'Devueltos antes';

  @override
  String libraryReturnedOn(String date) {
    return 'Devuelto el $date';
  }

  @override
  String get libraryNoLoans => 'No hay libros prestados';

  @override
  String get libraryNoLoansMessage =>
      'Los libros prestados en el mostrador de la biblioteca aparecen aquí con su fecha de devolución.';

  @override
  String libraryLoanDays(int days) {
    return 'Los libros se prestan por $days días.';
  }

  @override
  String get libraryAbout => 'Sobre el libro';

  @override
  String get schoolMessages => 'Mensajes';

  @override
  String get schoolMessagesWithTeachers => 'Con tus profesores';

  @override
  String get schoolMessagesWithFamilies => 'Con las familias de tus clases';

  @override
  String get schoolMessagesOff =>
      'Tu escuela no ha activado los mensajes entre profesores y familias.';

  @override
  String get schoolMessagesOffice => 'La dirección de la escuela';

  @override
  String get schoolMessagesOfficeHint => 'Escribe a la escuela cuando quieras.';

  @override
  String get schoolMessagesTeachers => 'Profesores';

  @override
  String get schoolMessagesFamilies => 'Padres y alumnos';

  @override
  String schoolMessagesParentOf(String names) {
    return 'Padre o madre de $names';
  }

  @override
  String get schoolMessagesClassTeacher => 'Tutor de la clase';

  @override
  String get schoolMessagesTeacherFirst =>
      'El profesor escribe primero; después puedes responder.';

  @override
  String schoolMessagesHours(String days, String from, String to) {
    return 'Se pueden enviar mensajes los $days, de $from a $to.';
  }

  @override
  String schoolMessagesOpensAt(String when) {
    return 'Podrás volver a escribir el $when.';
  }

  @override
  String get schoolMessagesClosed => 'La escuela cerró esta conversación.';

  @override
  String get schoolMessagesNotAllowed =>
      'La escuela no permite mensajes aquí por ahora.';

  @override
  String get schoolMessagesTextOnly =>
      'La escuela solo permite mensajes de texto.';

  @override
  String get schoolMessagesAdminReads =>
      'La dirección de la escuela puede leer esta conversación.';

  @override
  String get schoolMessagesPrivate =>
      'Esta conversación es privada: la escuela solo la lee si se denuncia algún mensaje.';

  @override
  String get schoolMessagesNone => 'Aún no hay nadie a quien escribir.';

  @override
  String get schoolMessagesWriteClass => 'Escribir a toda una clase';

  @override
  String classMessageTitle(String name) {
    return 'Escribir a $name';
  }

  @override
  String get classMessageTo => 'Enviar a';

  @override
  String get classMessageParents => 'Padres';

  @override
  String get classMessageStudents => 'Alumnos';

  @override
  String get classMessageFamilies => 'Padres y alumnos';

  @override
  String get classMessageHint =>
      'Cada persona lo recibe por separado y sus respuestas solo te llegan a ti.';

  @override
  String classMessageSent(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Enviado a $count personas.',
      one: 'Enviado a $count persona.',
    );
    return '$_temp0';
  }

  @override
  String classMessageNotInApp(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count personas aún no han iniciado sesión en la app.',
      one: '$count persona aún no ha iniciado sesión en la app.',
    );
    return '$_temp0';
  }

  @override
  String get classMessageMissing => 'Escribe primero el mensaje.';

  @override
  String get checkinTitle => 'Registro de entrada y salida';

  @override
  String get checkinButton => 'Registrar entrada';

  @override
  String get checkoutButton => 'Registrar salida';

  @override
  String get checkinCardTitle => 'Hoy en la escuela';

  @override
  String get checkinStateNotYet => 'Entrada sin registrar';

  @override
  String get checkinStateIn => 'Entrada registrada';

  @override
  String get checkinStateLeft => 'Salida registrada';

  @override
  String get checkinStateAbsent => 'Ausente';

  @override
  String get checkinStateExcused => 'Justificada';

  @override
  String get checkinStateLeave => 'De permiso';

  @override
  String get checkinStateOff => 'No es día lectivo';

  @override
  String checkinInAt(String time) {
    return 'Entrada a las $time';
  }

  @override
  String checkinOutAt(String time) {
    return 'Salida a las $time';
  }

  @override
  String get checkinLate => 'Con retraso';

  @override
  String get checkinLeftEarly => 'Salida anticipada';

  @override
  String checkinTimes(String starts, String ends, String late) {
    return '$starts–$ends · tarde a partir de las $late';
  }

  @override
  String get checkinCodeLabel => 'Código de la puerta';

  @override
  String get checkinCodeHint =>
      'Los seis dígitos de la pantalla de la escuela en la puerta';

  @override
  String get checkinWithLocation => 'Usar mi ubicación';

  @override
  String get checkinBothNote =>
      'Tu escuela pide el código de la puerta y tu ubicación.';

  @override
  String get checkinLocating => 'Buscando tu ubicación…';

  @override
  String get checkinLocationOff =>
      'Activa la ubicación del teléfono para registrar la entrada.';

  @override
  String get checkinLocationDenied =>
      'Permite que la app use tu ubicación para registrar la entrada.';

  @override
  String get checkinLocationFailed =>
      'No pudimos encontrar tu ubicación. Inténtalo de nuevo.';

  @override
  String checkinDoneOnTime(String time) {
    return 'Entrada registrada a las $time, a tiempo.';
  }

  @override
  String checkinDoneLate(String time) {
    return 'Entrada registrada a las $time: con retraso.';
  }

  @override
  String checkinDoneOut(String time) {
    return 'Salida registrada a las $time.';
  }

  @override
  String checkinDoneEarly(String time) {
    return 'Salida registrada a las $time, antes del final de la jornada.';
  }

  @override
  String get checkinMonth => 'Este mes';

  @override
  String get checkinCountPresent => 'Presentes';

  @override
  String get checkinCountAbsent => 'Ausencias';

  @override
  String get checkinNoDays => 'Aún no hay días lectivos este mes.';

  @override
  String checkinCorrected(String reason) {
    return 'Corregido por la escuela: $reason';
  }

  @override
  String get checkinOff =>
      'Tu escuela no admite registros de entrada en la app.';

  @override
  String get checkinNotSchoolDay => 'Hoy no es uno de tus días lectivos.';

  @override
  String get checkinAtGate => 'En la puerta';

  @override
  String get tabStaff => 'Personal';

  @override
  String get staffNotStaff => 'Para el personal de la escuela';

  @override
  String get staffNotStaffMessage =>
      'La escuela añade los números de su personal; inician sesión con ellos y su trabajo aparece aquí.';

  @override
  String get staffWork => 'Tu trabajo';

  @override
  String staffDays(String days) {
    return 'Días: $days';
  }

  @override
  String staffHours(String starts, String ends) {
    return 'Horario: $starts–$ends';
  }

  @override
  String get staffDuties => 'Guardias';

  @override
  String get staffLeave => 'Solicitudes de permiso';

  @override
  String get staffNews => 'Noticias del personal';

  @override
  String get staffNoNews => 'Aún no hay noticias del personal.';

  @override
  String get leaveAsk => 'Pedir un permiso';

  @override
  String get leaveKind => 'Tipo de permiso';

  @override
  String get leaveSick => 'Enfermedad';

  @override
  String get leaveAnnual => 'Vacaciones';

  @override
  String get leaveOther => 'Otro';

  @override
  String get leaveFirstDay => 'Primer día';

  @override
  String get leaveLastDay => 'Último día';

  @override
  String get leaveNote => 'Nota (opcional)';

  @override
  String get leaveAddPhoto => 'Foto de un documento';

  @override
  String get leaveAddFile => 'PDF';

  @override
  String get leaveSend => 'Enviar la solicitud';

  @override
  String get leaveSent => 'Enviada. La escuela responderá en la app.';

  @override
  String get leaveNone => 'Aún no hay solicitudes de permiso.';

  @override
  String leaveDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count días',
      one: '$count día',
    );
    return '$_temp0';
  }

  @override
  String get leavePending => 'En espera';

  @override
  String get leaveApproved => 'Aprobado';

  @override
  String get leaveRefused => 'No aprobado';

  @override
  String get leaveCancelled => 'Retirada';

  @override
  String get leaveWithdraw => 'Retirar';

  @override
  String leaveSchoolNote(String note) {
    return 'La escuela: $note';
  }

  @override
  String leaveDates(String from, String to) {
    return '$from – $to';
  }

  @override
  String get leaveDatesOrder =>
      'El último día debe ser igual o posterior al primero.';

  @override
  String get classroomSyllabus => 'Plan de estudios';

  @override
  String get syllabusNone => 'Aún no hay plan de estudios para esta clase';

  @override
  String get syllabusNoneMessage =>
      'La escuela redacta el plan de estudios de cada materia. Aparecerá aquí cuando lo haga.';

  @override
  String syllabusCovered(int covered, int total, int percent) {
    return '$covered de $total vistos ($percent %)';
  }

  @override
  String syllabusPlanned(int percent) {
    return 'El plan: $percent % a día de hoy';
  }

  @override
  String syllabusBehind(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count lecciones por detrás del plan',
      one: '$count lección por detrás del plan',
    );
    return '$_temp0';
  }

  @override
  String get syllabusOnPlan => 'Al día';

  @override
  String get syllabusAhead => 'Adelantado';

  @override
  String syllabusPlanNow(String topic) {
    return 'Según el plan ahora: $topic';
  }

  @override
  String syllabusDays(String from, String to) {
    return '$from – $to';
  }

  @override
  String syllabusCoveredOn(String date) {
    return 'Visto el $date';
  }

  @override
  String get syllabusNotCovered => 'Aún no visto';

  @override
  String get syllabusMarkCovered => 'Marcar como visto';

  @override
  String get syllabusUnmark => 'No visto';

  @override
  String get syllabusCoveredDay => 'Visto el';

  @override
  String get syllabusNote => 'Nota (opcional)';

  @override
  String get classroomReports => 'Informes a la escuela';

  @override
  String get classroomReportsHint =>
      'Sobre tus alumnos y clases: borradores, enviados, devueltos y aprobados';

  @override
  String get reportsDrafts => 'Borradores';

  @override
  String get reportsSent => 'Enviados';

  @override
  String get reportsReturned => 'Devueltos';

  @override
  String get reportsApproved => 'Aprobados';

  @override
  String get reportsNone => 'No hay informes aquí';

  @override
  String get reportsWrite => 'Redactar un informe';

  @override
  String get reportsTemplate => 'Plantilla';

  @override
  String get reportsNoTemplates =>
      'La escuela aún no ha creado sus plantillas de informe.';

  @override
  String get reportsClass => 'Clase';

  @override
  String get reportsStudent => 'Alumno';

  @override
  String get reportsSubject => 'Materia (opcional)';

  @override
  String get reportsNoSubject => 'Sin materia';

  @override
  String get reportsStart => 'Empezar el informe';

  @override
  String get reportsChooseMissing =>
      'Elige una plantilla, una clase y, si el informe es sobre un alumno, el alumno.';

  @override
  String get reportsSaveDraft => 'Guardar borrador';

  @override
  String get reportsSend => 'Enviar a la escuela';

  @override
  String get reportsNoteForSchool => 'Una nota para la escuela (opcional)';

  @override
  String get reportsDraftSaved => 'Borrador guardado.';

  @override
  String get reportsSentDone => 'Enviado a la escuela.';

  @override
  String get reportsDelete => 'Eliminar borrador';

  @override
  String get reportsDeleteConfirm => '¿Eliminar este borrador?';

  @override
  String get reportsDeleted => 'Borrador eliminado.';

  @override
  String get reportsRead => 'Leído por la escuela';

  @override
  String get reportsNotRead => 'Aún sin leer';

  @override
  String get reportsShared => 'Compartido con los padres';

  @override
  String get reportsFromSchool => 'La escuela';

  @override
  String get reportsFromYou => 'Tú';

  @override
  String get reportsComments => 'Comentarios';

  @override
  String get reportsLocked =>
      'La escuela tiene este informe. Podrás cambiarlo si te lo devuelve.';

  @override
  String get reportsReturnedBanner =>
      'La escuela lo devolvió para hacer cambios: lee su comentario, cambia el informe y envíalo de nuevo.';

  @override
  String reportsRatingOf(int value) {
    return '$value de 5';
  }

  @override
  String reportsPeriod(String from, String to) {
    return '$from – $to';
  }

  @override
  String reportsRequiredMissing(String label) {
    return 'Completa “$label” antes de enviar.';
  }

  @override
  String get schoolReports => 'Informes de profesores';

  @override
  String get schoolReportsNone => 'Aún no hay informes compartidos';

  @override
  String get schoolReportsNoneMessage =>
      'Cuando la escuela comparta un informe de un profesor sobre tu hijo, aparecerá aquí.';

  @override
  String schoolReportsBy(String name) {
    return 'Por $name';
  }

  @override
  String get schoolReportsParentsOnly =>
      'La escuela los comparte con los padres del alumno.';

  @override
  String get syllabusSaved => 'Guardado.';

  @override
  String get bundles => 'Paquetes';

  @override
  String bundleCourseCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count cursos',
      one: '$count curso',
    );
    return '$_temp0';
  }

  @override
  String bundleInsteadOf(String price) {
    return 'En lugar de $price';
  }

  @override
  String get bundlePrice => 'Precio del paquete';

  @override
  String get bundleBuy => 'Comprar el paquete';

  @override
  String get bundleCoursesIn => 'Cursos de este paquete';

  @override
  String bundleOwnedSome(int count) {
    return 'Ya tienes $count de estos cursos: siguen siendo tuyos y el paquete añade los demás.';
  }

  @override
  String get bundleOwned => 'Ya tienes todos los cursos de este paquete.';

  @override
  String get bundleEnrolled =>
      'Tienes todos los cursos del paquete. ¡Feliz aprendizaje!';

  @override
  String get bundleMyCourses => 'Ir a Mis cursos';

  @override
  String get bundleAlsoIn => 'También en un paquete';

  @override
  String get bundleNotSold => 'Este paquete no se puede comprar en la app.';

  @override
  String get loadingBundle => 'Cargando el paquete…';

  @override
  String get couponFree => 'El cupón lo deja gratis: no pagas nada.';

  @override
  String get couponEnrollFree => 'Inscribirme gratis';

  @override
  String get attemptAwaitingResults =>
      'Los resultados salen al cerrar el examen';

  @override
  String get learningPaths => 'Rutas de aprendizaje';

  @override
  String get noLearningPaths => 'Aún no hay rutas de aprendizaje';

  @override
  String pathProgress(int done, int total) {
    return '$done de $total cursos completados';
  }

  @override
  String get pathInOrder => 'Haz estos cursos en orden';

  @override
  String get pathLocked => 'Se abre después del curso anterior';

  @override
  String get courseDoneLabel => 'Completados';

  @override
  String get prerequisitesTitle => 'Termina primero estos cursos';

  @override
  String get prerequisitesHint => 'Podrás inscribirte cuando los completes.';

  @override
  String finalScore(int score) {
    return 'Puntuación final: $score %';
  }

  @override
  String finalScoreNeeded(int score, int min) {
    return 'Puntuación final: $score % · se necesita $min % para completarlo';
  }

  @override
  String get achievementsTitle => 'Puntos e insignias';

  @override
  String pointsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count puntos',
      one: '$count punto',
    );
    return '$_temp0';
  }

  @override
  String streakDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Racha de $count días',
      one: 'Racha de $count día',
    );
    return '$_temp0';
  }

  @override
  String bestStreak(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Mejor racha: $count días',
      one: 'Mejor racha: $count día',
    );
    return '$_temp0';
  }

  @override
  String get badgesTitle => 'Insignias';

  @override
  String get badgeNotYet => 'Aún no';

  @override
  String get badgeFirstLesson => 'Primera lección';

  @override
  String get badgeFirstQuiz => 'Primer cuestionario aprobado';

  @override
  String get badgePerfectQuiz => 'Cuestionario perfecto';

  @override
  String get badgeFirstAssignment => 'Primera tarea';

  @override
  String get badgeStreak7 => 'Racha de 7 días';

  @override
  String get badgeCourseCompleted => 'Curso completado';

  @override
  String get badgePathCompleted => 'Ruta completada';

  @override
  String get badgePoints500 => '500 puntos';

  @override
  String get leaderboardTitle => 'Clasificación';

  @override
  String get leaderboardCourse => 'Curso';

  @override
  String get leaderboardCohort => 'Mi grupo';

  @override
  String leaderboardRank(int rank, int total) {
    return 'Eres el n.º $rank de $total';
  }

  @override
  String get leaderboardEmpty => 'Aún no hay nadie en la clasificación';

  @override
  String get leaderboardPrivacy => 'Solo se muestran el nombre y una inicial.';

  @override
  String get leaderboardYou => 'Tú';

  @override
  String get myNotes => 'Mis notas';

  @override
  String get notesTitle => 'Notas';

  @override
  String get notesPrivate => 'Solo tú puedes ver tus notas.';

  @override
  String get noNotes => 'Aún no hay notas';

  @override
  String get noteHint => 'Escribe una nota para ti';

  @override
  String get addNote => 'Añadir nota';

  @override
  String noteAt(String time) {
    return 'En $time';
  }

  @override
  String get editNote => 'Editar nota';

  @override
  String get deleteNote => 'Eliminar nota';

  @override
  String get bookmarkLesson => 'Añadir marcador';

  @override
  String get removeBookmark => 'Quitar marcador';

  @override
  String get bookmarksTitle => 'Marcadores';

  @override
  String get lessonDiscussion => 'Conversación';

  @override
  String discussionCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count preguntas',
      one: '$count pregunta',
      zero: 'Aún no hay preguntas',
    );
    return '$_temp0';
  }

  @override
  String get askAboutLesson => 'Preguntar sobre esta lección';

  @override
  String get pinnedLabel => 'Fijada';

  @override
  String get pinQuestion => 'Fijar';

  @override
  String get unpinQuestion => 'Desfijar';

  @override
  String get deleteQuestion => 'Eliminar pregunta';

  @override
  String get deleteAnswer => 'Eliminar respuesta';

  @override
  String get deleteConfirm => '¿Eliminar? No se puede deshacer.';

  @override
  String get examLabel => 'Examen';

  @override
  String examOpensAt(String time) {
    return 'Abre $time';
  }

  @override
  String examClosesAt(String time) {
    return 'Cierra $time';
  }

  @override
  String get examNotOpen => 'Este examen aún no está abierto';

  @override
  String get examClosed => 'Este examen se cerró';

  @override
  String get examResume => 'Volver al examen';

  @override
  String examResultsAt(String time) {
    return 'Tus resultados salen $time';
  }

  @override
  String get examTimeUp =>
      'Se acabó el tiempo: tus respuestas llegaron demasiado tarde.';

  @override
  String get examTimedHint => 'El tiempo sigue corriendo si sales de la app.';

  @override
  String get rubricTitle => 'Rúbrica';

  @override
  String rubricPoints(int points, int max) {
    return '$points de $max';
  }

  @override
  String rubricLevelPoints(String level, int points) {
    return '$level · $points';
  }

  @override
  String get rubricChooseAll => 'Elige un nivel para cada criterio';

  @override
  String rubricTotal(int score, int max) {
    return 'Puntuación: $score de $max';
  }

  @override
  String tryOf(int attempt, int total) {
    return 'Intento $attempt de $total';
  }

  @override
  String triesLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Puedes volver a entregarlo $count veces.',
      one: 'Puedes volver a entregarlo $count vez.',
    );
    return '$_temp0';
  }

  @override
  String get handInAgain => 'Entregar de nuevo';

  @override
  String get tabParent => 'Familia';

  @override
  String get parentNotParentTitle => 'Para los padres de la escuela';

  @override
  String get parentNotParentMessage =>
      'La escuela no ha añadido este número como de padre o madre. Pide que lo vinculen a tus hijos.';

  @override
  String get parentChildrenTitle => 'Tus hijos están en la pestaña Familia';

  @override
  String get parentChildrenMessage =>
      'El día de cada hijo, las autorizaciones por firmar, las ausencias por justificar y quién los recoge.';

  @override
  String get parentOpen => 'Abrir la pestaña Familia';

  @override
  String parentDayOff(String title) {
    return 'Hoy no hay clases: $title';
  }

  @override
  String parentPicksUpToday(String name) {
    return 'Hoy lo recoge: $name';
  }

  @override
  String get parentAtTheGate => 'En la puerta';

  @override
  String parentHomeworkDue(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count tareas pendientes',
      one: '$count tarea pendiente',
      zero: 'No hay tareas pendientes',
    );
    return '$_temp0';
  }

  @override
  String get parentLatestGrades => 'Últimas notas';

  @override
  String parentBehaviourPoints(int points) {
    return '$points puntos';
  }

  @override
  String get parentLibraryBooks => 'Libros de la biblioteca';

  @override
  String parentBookDue(String date) {
    return 'Devolver el $date';
  }

  @override
  String parentBookOverdue(String date) {
    return 'Atrasado desde el $date';
  }

  @override
  String get parentBusOnTheWay => 'El autobús va en camino';

  @override
  String get parentComing => 'Próximamente';

  @override
  String parentEverything(String name) {
    return 'Todo sobre $name';
  }

  @override
  String get parentSlips => 'Autorizaciones';

  @override
  String parentSlipsWaiting(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count por firmar',
      one: '$count por firmar',
      zero: 'Nada que firmar',
    );
    return '$_temp0';
  }

  @override
  String get parentExcuses => 'Justificantes de ausencia';

  @override
  String get parentExcusesSubtitle => 'Uno o varios días, con el motivo';

  @override
  String get parentPickup => 'Quién recoge';

  @override
  String parentPickupPeople(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count personas',
      one: '$count persona',
      zero: 'Aún no hay nadie en la lista',
    );
    return '$_temp0';
  }

  @override
  String parentReportsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count compartidos',
      one: '$count compartido',
      zero: 'Aún no se ha compartido nada',
    );
    return '$_temp0';
  }

  @override
  String slipDue(String date) {
    return 'Responder antes del $date';
  }

  @override
  String get slipClosed => 'Cerrada';

  @override
  String slipFee(String note) {
    return 'Cuota: $note';
  }

  @override
  String get slipYes => 'Sí, autorizo';

  @override
  String get slipNo => 'No';

  @override
  String slipSignedYes(String name) {
    return '$name firmó el sí';
  }

  @override
  String slipSignedNo(String name) {
    return '$name firmó el no';
  }

  @override
  String get slipNotAnswered => 'Sin responder';

  @override
  String slipAgree(String child, String title) {
    return '$child puede participar: $title.';
  }

  @override
  String slipDecline(String child, String title) {
    return '$child no participará: $title.';
  }

  @override
  String get slipYourName => 'Tu nombre';

  @override
  String get slipSign => 'Firmar';

  @override
  String get slipSigned => 'Firmado. La escuela ve tu respuesta.';

  @override
  String get slipsNone => 'No hay autorizaciones.';

  @override
  String get slipNameNeeded => 'Firma con tu nombre.';

  @override
  String get excuseNew => 'Justificar una ausencia';

  @override
  String get excuseFirstDay => 'Primer día';

  @override
  String get excuseLastDay => 'Último día';

  @override
  String get excuseReason => 'Motivo';

  @override
  String get excuseAddPhoto => 'Foto de una nota';

  @override
  String get excuseAddFile => 'PDF';

  @override
  String get excuseSend => 'Enviar a la escuela';

  @override
  String get excuseSent => 'Enviado. La escuela responderá en la app.';

  @override
  String get excuseReasonNeeded => 'Escribe el motivo.';

  @override
  String get excusePending => 'En espera';

  @override
  String get excuseAccepted => 'Justificada';

  @override
  String get excuseDeclined => 'No aceptado';

  @override
  String get excuseWithdrawn => 'Retirada';

  @override
  String get excuseWithdraw => 'Retirar';

  @override
  String get excusesNone => 'No se ha enviado ningún justificante.';

  @override
  String excuseSchoolNote(String note) {
    return 'La escuela: $note';
  }

  @override
  String pickupIntro(String name) {
    return 'Quién puede recoger a $name de la escuela. La escuela ve esta lista en la puerta.';
  }

  @override
  String get pickupNone => 'Aún no hay nadie en la lista.';

  @override
  String get pickupAdd => 'Añadir a alguien';

  @override
  String get pickupName => 'Nombre';

  @override
  String get pickupRelation => 'Parentesco';

  @override
  String get pickupPhone => 'Teléfono';

  @override
  String get pickupPhoto => 'Añadir una foto';

  @override
  String get pickupRemove => 'Quitar';

  @override
  String get pickupSaved => 'Guardado. La escuela ve la lista.';

  @override
  String get pickupNameNeeded => 'Escribe su nombre.';

  @override
  String get pickupOneDay => 'Solo por un día';

  @override
  String get pickupOneDayIntro =>
      '¿Otra persona recoge un día? Avisa a la escuela: lo verá en el panel de ese día.';

  @override
  String get pickupDay => 'Día';

  @override
  String get pickupNote => 'Nota para la escuela';

  @override
  String get pickupTell => 'Avisar a la escuela';

  @override
  String get pickupTold => 'La escuela lo verá en el panel de ese día.';

  @override
  String pickupNoteLine(String date, String name) {
    return '$date: $name';
  }

  @override
  String get pickupTakeBack => 'Retirar';

  @override
  String get staffPayslips => 'Mis nóminas';

  @override
  String get payslipsNone =>
      'Aún no hay nóminas. Aparecerán aquí cuando la escuela las cierre.';

  @override
  String get payslipsByHand =>
      'La escuela registra los sueldos a mano: paga en efectivo o por transferencia y lo anota aquí.';

  @override
  String get payslipUnpaid => 'Sin pagar';

  @override
  String get payslipPartPaid => 'Pagada en parte';

  @override
  String get payslipPaid => 'Pagada';

  @override
  String payslipNetLine(String amount) {
    return 'Neto $amount';
  }

  @override
  String get payslipBase => 'Sueldo base';

  @override
  String get payslipBonus => 'Bono';

  @override
  String get payslipDeduction => 'Descuento';

  @override
  String payslipAbsences(int count) {
    return 'Ausencias ($count)';
  }

  @override
  String payslipLateness(int count) {
    return 'Retrasos ($count)';
  }

  @override
  String get payslipAdvance => 'Anticipo recuperado';

  @override
  String get payslipGross => 'Bruto';

  @override
  String get payslipDeductions => 'Descuentos';

  @override
  String get payslipNet => 'Sueldo neto';

  @override
  String get payslipPaidSoFar => 'De pago';

  @override
  String get payslipLeft => 'Por pagar';

  @override
  String get payslipPayments => 'Pagos';

  @override
  String payslipCash(String date) {
    return 'Efectivo, $date';
  }

  @override
  String payslipBank(String date) {
    return 'Transferencia, $date';
  }

  @override
  String payslipDays(
    int working,
    int present,
    int absent,
    int late,
    int leave,
  ) {
    return '$working días laborables · $present presentes · $absent ausencias · $late retrasos · $leave de permiso';
  }

  @override
  String get payslipViewPdf => 'Ver el PDF';

  @override
  String get payslipDownloadPdf => 'Descargar el PDF';

  @override
  String get payslipAdvances => 'Anticipos';

  @override
  String payslipAdvanceLine(
    String amount,
    String date,
    String instalment,
    String left,
  ) {
    return '$amount entregado el $date · $instalment al mes · quedan $left';
  }

  @override
  String get uniRegister => 'Inscripción del periodo';

  @override
  String get uniTimetable => 'Mi horario';

  @override
  String get uniResults => 'Resultados';

  @override
  String get uniTranscript => 'Expediente académico';

  @override
  String get uniStudyPlan => 'Plan de estudios';

  @override
  String get uniGpa => 'Promedio (GPA)';

  @override
  String uniCreditsOf(String earned, String required) {
    return '$earned de $required créditos';
  }

  @override
  String uniCredits(String credits) {
    return '$credits créditos';
  }

  @override
  String uniAdvisor(String name) {
    return 'Asesor: $name';
  }

  @override
  String get uniNoProgram => 'Aún no tienes programa: la universidad lo añade.';

  @override
  String get uniStatusDraft => 'No enviada';

  @override
  String get uniStatusSubmitted => 'Con tu asesor';

  @override
  String get uniStatusApproved => 'Aprobada';

  @override
  String get uniStatusReturned => 'Devuelta';

  @override
  String uniPhaseBefore(String date) {
    return 'La inscripción abre el $date';
  }

  @override
  String uniPhaseOpen(String date) {
    return 'La inscripción está abierta hasta el $date';
  }

  @override
  String uniPhaseDrop(String date) {
    return 'Puedes dar de baja un curso hasta el $date';
  }

  @override
  String get uniPhaseClosed => 'La inscripción de este periodo está cerrada';

  @override
  String uniCreditsRange(String taken, String min, String max) {
    return '$taken créditos · de $min a $max por periodo';
  }

  @override
  String get uniMySections => 'Mis grupos';

  @override
  String get uniOffered => 'Grupos ofrecidos';

  @override
  String get uniAdd => 'Añadir';

  @override
  String get uniJoinWaitlist => 'Apuntarme a la lista de espera';

  @override
  String get uniDrop => 'Dar de baja';

  @override
  String uniDropConfirm(String course) {
    return '¿Dar de baja $course?';
  }

  @override
  String uniSeatsLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Quedan $count plazas',
      one: 'Queda $count plaza',
      zero: 'Completo',
    );
    return '$_temp0';
  }

  @override
  String get uniEnrolPending => 'Pendiente de aprobación';

  @override
  String get uniEnrolEnrolled => 'Inscripción confirmada';

  @override
  String get uniEnrolWaitlisted => 'Lista de espera';

  @override
  String get uniSubmit => 'Enviar a mi asesor';

  @override
  String get uniSubmitted => 'Enviado a tu asesor.';

  @override
  String uniAdvisorNote(String note) {
    return 'Tu asesor: $note';
  }

  @override
  String get uniReadOnly => 'Solo el estudiante puede cambiar la inscripción.';

  @override
  String get uniNoSections => 'Aún no hay grupos en este periodo.';

  @override
  String get uniNoLectures => 'No hay clases este periodo.';

  @override
  String get uniNoLecturesToday => 'Hoy no hay clases.';

  @override
  String uniTermGpa(String gpa) {
    return 'GPA del periodo: $gpa';
  }

  @override
  String get uniCumulative => 'GPA acumulado';

  @override
  String get uniNoResults => 'Aún no hay resultados.';

  @override
  String get uniOpenPdf => 'Abrir el PDF';

  @override
  String get uniPlanDone => 'Hechos';

  @override
  String get uniPlanInProgress => 'En curso';

  @override
  String get uniPlanLeft => 'Restantes';

  @override
  String uniPlanCredits(
    String done,
    String inProgress,
    String left,
    String required,
  ) {
    return '$done hechos · $inProgress en curso · $left restantes de $required créditos';
  }

  @override
  String uniYear(int year) {
    return 'Año $year';
  }

  @override
  String get uniElective => 'Optativa';

  @override
  String uniStudents(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count estudiantes',
      one: '$count estudiante',
    );
    return '$_temp0';
  }

  @override
  String get uniAdvisees => 'Mis asesorados';

  @override
  String uniAdviseesWaiting(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count inscripciones te esperan',
      one: '$count inscripción te espera',
      zero: 'No tienes nada pendiente',
    );
    return '$_temp0';
  }

  @override
  String get uniNoTeaching =>
      'No hay grupos este periodo: la universidad te añade como profesor.';

  @override
  String get uniPublished => 'Resultados publicados';

  @override
  String get uniPublish => 'Publicar resultados';

  @override
  String get uniPublishConfirm =>
      'Los alumnos y sus padres ven las notas y reciben un aviso.';

  @override
  String get uniSaveGrades => 'Guardar notas';

  @override
  String get uniGradesSaved => 'Notas guardadas.';

  @override
  String get uniResultsPublished => 'Publicado. Se avisó a los alumnos.';

  @override
  String get uniMark => 'Nota (%)';

  @override
  String get uniGrade => 'Calificación';

  @override
  String get uniNoGrade => 'Sin nota';

  @override
  String get uniApprove => 'Aprobar';

  @override
  String get uniSendBack => 'Devolver';

  @override
  String get uniNoteHint => 'Nota para el estudiante (opcional)';

  @override
  String get uniApproved => 'Aprobada. Se avisó al estudiante.';

  @override
  String get uniSentBack => 'Devuelta. Se avisó al estudiante.';

  @override
  String get uniNoAdvisees => 'No hay estudiantes que asesorar este periodo.';

  @override
  String get uniAttendanceSaved => 'Asistencia guardada.';

  @override
  String get hubSignInIntro =>
      'Inicia sesión con el teléfono o correo que añadió la empresa para la que repartes.';

  @override
  String get hubCompaniesTitle => 'Tus empresas';

  @override
  String get hubCompaniesIntro =>
      'Elige la empresa para la que repartes ahora.';

  @override
  String get hubNoCompaniesTitle => 'Aún no hay empresas';

  @override
  String get hubNoCompaniesMessage =>
      'Ninguna empresa ha añadido todavía tu número o correo como repartidor en Yallapp Courier. Pide a la empresa para la que repartes que lo añada y vuelve a comprobar.';

  @override
  String get hubCheckAgain => 'Volver a comprobar';

  @override
  String hubJobsWaiting(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count trabajos en espera',
      one: '$count trabajo en espera',
      zero: 'No hay trabajos en espera',
    );
    return '$_temp0';
  }

  @override
  String get hubOffDuty => 'Fuera de servicio';

  @override
  String get hubPaused => 'En pausa por la empresa';

  @override
  String hubPausedMessage(String company) {
    return '$company te ha suspendido como repartidor. Pide que te reactiven.';
  }

  @override
  String hubCompanyGone(String company) {
    return '$company ya no es una de tus empresas.';
  }

  @override
  String hubSessionEnded(String company) {
    return 'Tu sesión en $company terminó. Ábrela de nuevo desde la lista.';
  }

  @override
  String get hubCompanyGroup => 'Empresa';

  @override
  String get hubSwitchCompany => 'Cambiar de empresa';

  @override
  String get hubSignOutMessage =>
      'Se cerrará tu sesión de Yallapp Courier y de todas las empresas en este teléfono.';

  @override
  String hubOpening(String company) {
    return 'Abriendo $company…';
  }

  @override
  String get hubDeleteAccount => 'Eliminar mi cuenta de Yallapp Courier';

  @override
  String get hubDeleteAccountTitle => '¿Eliminar tu cuenta de Yallapp Courier?';

  @override
  String get hubDeleteAccountMessage =>
      'Se cerrará tu sesión en todos los teléfonos y en todas las empresas. Cada empresa conserva su propio registro de tus entregas: pídele que te elimine allí.';

  @override
  String get marketDeliverTo => 'Entregar en';

  @override
  String get marketSearchHint => 'Restaurantes, platos o compras';

  @override
  String marketEta(int min, int max) {
    return '$min–$max min';
  }

  @override
  String get marketFreeDelivery => 'Envío gratis';

  @override
  String marketDeliveryFee(String fee) {
    return 'Envío $fee';
  }

  @override
  String get marketOutsideArea => 'Fuera de la zona de entrega';

  @override
  String get marketOutsideAreaBanner =>
      'Este local no entrega en tu dirección.';

  @override
  String get marketOutsideAreaMessage =>
      'Este local no entrega en tu dirección. Elige otra dirección o recoge el pedido si el local lo permite.';

  @override
  String marketMinOrder(String amount) {
    return 'Mín. $amount';
  }

  @override
  String get marketClub => 'Club';

  @override
  String get marketClubFree => 'Gratis con Club';

  @override
  String get marketJoinClub => 'Unirme';

  @override
  String get marketClubMember => 'Eres miembro';

  @override
  String get marketBusy => 'Muy solicitado';

  @override
  String marketClosedOpens(String time) {
    return 'Cerrado · abre $time';
  }

  @override
  String get marketClosed => 'Cerrado';

  @override
  String get marketOwnDelivery => 'Reparto propio';

  @override
  String get marketLiveTracking => 'Seguimiento en vivo';

  @override
  String get marketSeeAll => 'Ver todo';

  @override
  String get marketOrderAgain => 'Pedir de nuevo';

  @override
  String marketCode(String code) {
    return 'Código $code';
  }

  @override
  String get marketAdd => 'Añadir';

  @override
  String get marketPerKg => '/ kg';

  @override
  String get marketSoldOut => 'Agotado';

  @override
  String marketKm(String km) {
    return '$km km';
  }

  @override
  String marketSearchVendor(String name) {
    return 'Buscar en $name';
  }

  @override
  String get marketViewBasket => 'Ver la cesta';

  @override
  String marketBasketItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count artículos',
      one: '$count artículo',
    );
    return '$_temp0';
  }

  @override
  String get marketSupportNote =>
      '¿Dudas sobre un pedido? Nuestro equipo de soporte responde en la app a cualquier hora.';

  @override
  String get marketChoices => 'Opciones';

  @override
  String marketRatingsCount(String count) {
    return '($count)';
  }

  @override
  String get marketAisles => 'Pasillos';

  @override
  String get marketMenu => 'Menú';

  @override
  String get marketReviews => 'Reseñas';

  @override
  String get marketInfo => 'Info';

  @override
  String marketHours(String hours) {
    String _temp0 = intl.Intl.selectLogic(hours, {
      'allDay': 'Abierto las 24 horas',
      'other': 'Abierto $hours',
    });
    return '$_temp0';
  }

  @override
  String get marketNew => 'Nuevo';

  @override
  String get marketChooseAddress => 'Elige tu dirección';

  @override
  String get marketPerGram => '/ g';

  @override
  String get marketPerLitre => '/ L';

  @override
  String get marketKindRestaurant => 'Comida';

  @override
  String get marketKindGrocery => 'Mercado';

  @override
  String get marketKindShop => 'Tiendas';

  @override
  String marketPlaces(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count locales',
      one: '$count local',
    );
    return '$_temp0';
  }

  @override
  String get marketNewBasketTitle => '¿Empezar una cesta nueva?';

  @override
  String marketNewBasketMessage(String vendor) {
    return 'Tu cesta tiene artículos de $vendor. Cada pedido es de un solo local, así que se quitarán.';
  }

  @override
  String get marketNewBasketConfirm => 'Cesta nueva';

  @override
  String get marketCheckoutTitle => 'Tu cesta';

  @override
  String get marketEmptyBasketTitle => 'Tu cesta está vacía';

  @override
  String get marketEmptyBasketMessage =>
      'Añade platos o productos de un restaurante o una tienda.';

  @override
  String get marketBrowse => 'Explorar';

  @override
  String get marketDelivery => 'A domicilio';

  @override
  String get marketPickup => 'Recoger';

  @override
  String get marketDeliverHere => 'Entregar en';

  @override
  String get marketUseMyLocation => 'Usar mi ubicación';

  @override
  String get marketAddressDetails =>
      'Edificio, piso, puerta, punto de referencia';

  @override
  String get marketNeedAddress => 'Primero elige dónde entregar.';

  @override
  String get marketWhen => 'Cuándo';

  @override
  String get marketNow => 'Lo antes posible';

  @override
  String get marketLater => 'Programar';

  @override
  String marketScheduledFor(String time) {
    return 'Para $time';
  }

  @override
  String get marketCoupon => 'Código de cupón';

  @override
  String get marketApply => 'Aplicar';

  @override
  String get marketUseWallet => 'Usar el saldo de mi monedero';

  @override
  String get marketPayWith => 'Pagar con';

  @override
  String get marketPayCash => 'Pago contra entrega';

  @override
  String get marketPayCashPickup => 'Efectivo al recoger';

  @override
  String get marketPayCard => 'Tarjeta';

  @override
  String get marketPayApplePay => 'Apple Pay';

  @override
  String get marketPayGooglePay => 'Google Pay';

  @override
  String get marketPayWallet => 'Monedero';

  @override
  String get marketNotes => 'Una nota para el restaurante o la tienda';

  @override
  String get marketIfMissing => 'Si no hay existencias';

  @override
  String get marketIfMissingSimilar => 'Sustituir por uno similar';

  @override
  String get marketIfMissingRemove => 'Quitarlo';

  @override
  String marketPlaceOrder(String total) {
    return 'Hacer pedido · $total';
  }

  @override
  String get marketPricing => 'Calculando el total…';

  @override
  String get marketOrderSent => 'Tu pedido se envió.';

  @override
  String get marketOrderPaid =>
      'Pagado. Tu pedido va camino del restaurante o la tienda.';

  @override
  String marketOrderTitle(String reference) {
    return 'Pedido $reference';
  }

  @override
  String get marketStatusAwaitingPayment => 'Esperando el pago';

  @override
  String get marketStatusScheduled => 'Programado';

  @override
  String get marketStatusPlaced => 'Enviado al restaurante o a la tienda';

  @override
  String get marketStatusAccepted => 'En preparación';

  @override
  String get marketStatusPicking => 'Preparando productos';

  @override
  String get marketStatusReady => 'Listo';

  @override
  String get marketStatusOnTheWay => 'En camino';

  @override
  String get marketStatusDelivered => 'Entregado';

  @override
  String get marketStatusPickedUp => 'Recogido';

  @override
  String get marketStatusRejected => 'Rechazado';

  @override
  String get marketStatusCancelled => 'Cancelado';

  @override
  String marketPickupCode(String code) {
    return 'Código de recogida: $code';
  }

  @override
  String get marketCancelOrder => 'Cancelar pedido';

  @override
  String get marketPayAgain => 'Pagar ahora';

  @override
  String get marketMyOrders => 'Mis pedidos';

  @override
  String get marketNoOrders => 'Aún no tienes pedidos';

  @override
  String marketTrackingCourier(String name) {
    return '$name trae tu pedido';
  }

  @override
  String marketTrackingUpdated(String time) {
    return 'Actualizado $time';
  }

  @override
  String get marketVendorDelivers =>
      'El restaurante o la tienda entrega este pedido por su cuenta. Aquí verás cada paso.';

  @override
  String marketArrivesAt(String time) {
    return 'Llega hacia las $time';
  }

  @override
  String marketReadyAt(String time) {
    return 'Listo hacia las $time';
  }

  @override
  String get marketReportProblem => 'Informar de un problema';

  @override
  String get marketViewComplaint => 'Tu reclamación';

  @override
  String get marketComplaintWindow =>
      'Puedes informar de un problema hasta 48 horas después de que llegue el pedido. Nuestro equipo de soporte responde aquí en la app.';

  @override
  String marketComplaintTitle(String reference) {
    return 'Reclamación $reference';
  }

  @override
  String get marketWhatHappened => '¿Qué pasó?';

  @override
  String get marketReasonLate => 'Llegó tarde';

  @override
  String get marketReasonMissingItems => 'Faltaban artículos';

  @override
  String get marketReasonWrongItems => 'Artículos equivocados';

  @override
  String get marketReasonQuality => 'La calidad no era buena';

  @override
  String get marketReasonDamaged => 'Llegó dañado';

  @override
  String get marketReasonNotDelivered => 'Nunca llegó';

  @override
  String get marketReasonChargedWrong => 'Me cobraron mal';

  @override
  String get marketReasonCourier => 'Sobre el repartidor';

  @override
  String get marketReasonOther => 'Otro motivo';

  @override
  String get marketWhichItems => '¿Qué artículos?';

  @override
  String get marketTellUs => 'Cuéntanos qué pasó';

  @override
  String get marketTellUsMore => 'Escribe al menos unas palabras.';

  @override
  String marketComplaintPhotos(int count) {
    return 'Fotos ($count de 5)';
  }

  @override
  String get marketAddPhoto => 'Añadir una foto';

  @override
  String get marketPhotoType =>
      'Elige una foto JPEG, PNG o WebP de hasta 8 MB.';

  @override
  String get marketSendComplaint => 'Enviar a soporte';

  @override
  String get marketComplaintSent =>
      'Enviado. Nuestro equipo de soporte responderá aquí.';

  @override
  String get marketComplaintOpen => 'Enviada';

  @override
  String get marketComplaintInReview => 'En revisión';

  @override
  String get marketComplaintWaiting => 'Esperando tu respuesta';

  @override
  String get marketComplaintResolved => 'Resuelta';

  @override
  String get marketComplaintRejected => 'Cerrada sin reembolso';

  @override
  String marketDecisionRefund(String amount) {
    return 'Reembolsado: $amount';
  }

  @override
  String marketDecisionPartial(String amount) {
    return 'Reembolso parcial: $amount';
  }

  @override
  String marketDecisionCompensation(String amount) {
    return 'Compensación: $amount';
  }

  @override
  String get marketDecisionNone => 'Sin reembolso';

  @override
  String get marketDecisionToPayment => 'Devuelto a tu método de pago';

  @override
  String get marketDecisionToWallet => 'Añadido a tu monedero';

  @override
  String marketDecisionToCoupon(String code) {
    return 'Como cupón: $code';
  }

  @override
  String get marketWriteToSupport => 'Escribir a soporte';

  @override
  String get marketSupport => 'Soporte';

  @override
  String get marketYou => 'Tú';

  @override
  String get marketComplaintClosed => 'Esta reclamación está cerrada.';

  @override
  String get marketWallet => 'Monedero';

  @override
  String get marketWalletBalance => 'Tu saldo';

  @override
  String get marketWalletNote =>
      'Úsalo en tus próximos pedidos. No se puede retirar en efectivo.';

  @override
  String get marketWalletEmpty =>
      'Aquí aparecen los reembolsos y el saldo que te da soporte.';

  @override
  String marketClubJoinWith(String price) {
    return 'Unirme · $price';
  }

  @override
  String get marketClubPerMonth => 'al mes';

  @override
  String get marketClubPerYear => 'al año';

  @override
  String marketClubActiveUntil(String date) {
    return 'Miembro hasta el $date';
  }

  @override
  String marketClubSaved(String amount) {
    return 'Ahorrado hasta ahora: $amount';
  }

  @override
  String get marketClubWaiting =>
      'Esperando el pago. Tu membresía empezará cuando se confirme.';

  @override
  String get marketClubPayAgain =>
      'El pago no se completó. Inténtalo de nuevo.';

  @override
  String get marketClubNoRenew =>
      'Cada periodo se paga por separado; nada se renueva solo.';

  @override
  String get marketClubJoined => '¡Te damos la bienvenida al club!';

  @override
  String get marketClubNone => 'Esta app aún no tiene club.';

  @override
  String get tabSearch => 'Buscar';

  @override
  String get tabOrders => 'Pedidos';

  @override
  String get tabClub => 'Club';

  @override
  String get marketSearchStart =>
      'Busca un restaurante, un plato o algo de las tiendas.';

  @override
  String get marketSearchTry => 'Empieza por';

  @override
  String get marketSearchPlaces => 'Locales';

  @override
  String get marketSearchItems => 'Platos y productos';

  @override
  String marketSearchNone(String query) {
    return 'No se encontró nada para “$query”.';
  }

  @override
  String get marketListEmptyTitle => 'Aún no hay nada cerca de ti';

  @override
  String get marketListEmptyMessage =>
      'Prueba otra dirección o mira todo en el inicio.';

  @override
  String get tabVendor => 'Mi tienda';

  @override
  String get tabVendorStock => 'Existencias';

  @override
  String get notVendorTitle => 'Para el personal de las tiendas';

  @override
  String get notVendorMessage =>
      'Inicia sesión con el número o correo con el que te añadió el propietario de la app.';

  @override
  String get vendorLater => 'Más tarde';

  @override
  String get vendorPaused => 'En pausa: sin recibir pedidos';

  @override
  String get vendorPauseUntilBack => 'Hasta que vuelva a recibir pedidos';

  @override
  String get vendorPauseNote => 'Los pedidos programados siguen llegando.';

  @override
  String get vendorNoOrdersMessage =>
      'Los pedidos nuevos aparecen aquí con un sonido.';

  @override
  String vendorItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count artículos',
      one: '$count artículo',
    );
    return '$_temp0';
  }

  @override
  String get vendorItemsTitle => 'Artículos';

  @override
  String vendorFor(String time) {
    return 'Para $time';
  }

  @override
  String vendorCollect(String amount) {
    return 'Cobrar $amount en efectivo';
  }

  @override
  String get vendorCustomerNotes => 'Notas del cliente';

  @override
  String get vendorDeliverTo => 'Entregar en';

  @override
  String get vendorNoContact =>
      'Para cualquier asunto sobre el cliente, escribe al soporte de la app.';

  @override
  String get vendorRejectOutsideArea => 'Fuera de nuestra zona de entrega';

  @override
  String get vendorHandToDriver => 'Entregado a nuestro repartidor';

  @override
  String get vendorMarkDelivered => 'Entregado';

  @override
  String get vendorHandToCustomer => 'Recogido por el cliente';

  @override
  String get vendorHandedOver => 'Pedido actualizado';

  @override
  String get vendorPickupCodeTitle => 'Código del cliente';

  @override
  String get vendorPickupCode => 'Código de 4 dígitos';

  @override
  String get vendorStockSearch => 'Buscar artículos';

  @override
  String get vendorOutOfStockOnly => 'Solo agotados';

  @override
  String get vendorOutOfStock => 'Agotado';

  @override
  String get vendorStockEmpty => 'No se encontraron artículos';

  @override
  String get vendorPickItems => 'Preparar los artículos';

  @override
  String get vendorPickAgain => 'Cambiar la preparación';

  @override
  String get vendorPicked => 'Preparado';

  @override
  String get vendorSubstituted => 'Sustituido';

  @override
  String get vendorMissing => 'Falta';

  @override
  String get vendorPickedCount => 'Cuántos';

  @override
  String vendorPickedWeight(String unit) {
    return 'Peso en $unit';
  }

  @override
  String vendorWeightTolerance(int percent) {
    return 'Hasta un $percent % más de lo pedido';
  }

  @override
  String get vendorIfMissingSimilar => 'Si no hay: un artículo similar';

  @override
  String get vendorIfMissingChosen =>
      'Si no hay: el artículo que eligió el cliente';

  @override
  String get vendorIfMissingRemove => 'Si no hay: no incluirlo';

  @override
  String get vendorBringChosen => 'Lleva el artículo que eligió el cliente.';

  @override
  String get vendorChooseSubstitute => 'Elegir el artículo';

  @override
  String get vendorChangeSubstitute => 'Cambiar';

  @override
  String get vendorPickSave => 'Guardar la preparación';

  @override
  String get vendorPickSaved => 'Preparación guardada';

  @override
  String vendorPickNeedsAmount(String item) {
    return 'Indica cuánto preparaste de $item.';
  }

  @override
  String vendorPickNeedsSubstitute(String item) {
    return 'Elige qué llevas en lugar de $item.';
  }

  @override
  String vendorLinePicked(String amount) {
    return 'Preparado: $amount';
  }

  @override
  String vendorLineSubstituted(String item) {
    return 'En su lugar: $item';
  }

  @override
  String get vendorStatementsTitle => 'Estados de cuenta';

  @override
  String get vendorPreviousMonth => 'Mes anterior';

  @override
  String get vendorNextMonth => 'Mes siguiente';

  @override
  String vendorStatementOrders(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count pedidos',
      one: '$count pedido',
    );
    return '$_temp0';
  }

  @override
  String get vendorStatementEarns => 'Ganas';

  @override
  String get vendorStatementCommission => 'Comisión de la app';

  @override
  String get vendorStatementDue => 'A tu favor';

  @override
  String get vendorStatementYouOwe => 'Debes a la app';

  @override
  String get vendorStatementEmpty => 'No hay pedidos entregados este mes';

  @override
  String get vendorStatementOrdersTitle => 'Pedidos';

  @override
  String vendorStatementDueEach(String amount) {
    return '$amount para ti';
  }

  @override
  String get vendorStatementAdjustments => 'Reembolsos y compensaciones';

  @override
  String vendorAdjustmentRefund(String reference) {
    return 'Reembolso de $reference';
  }

  @override
  String vendorAdjustmentCompensation(String reference) {
    return 'Compensación de $reference';
  }

  @override
  String get vendorPaidByYou => 'Pagado por ti';

  @override
  String get vendorPaidByApp => 'Pagado por la app';

  @override
  String get vendorComplaintsTitle => 'Reclamaciones';

  @override
  String get vendorComplaintsEmptyTitle => 'No hay reclamaciones';

  @override
  String get vendorComplaintsEmptyMessage =>
      'Aquí aparecen las reclamaciones que el soporte de la app comparte contigo.';

  @override
  String vendorComplaintOrder(String reference) {
    return 'Pedido $reference';
  }

  @override
  String get schoolInStaffAppTitle => 'Tu trabajo está en la app del personal';

  @override
  String get schoolInStaffAppMessage =>
      'Los profesores y el personal usan la app del personal. Inicia sesión allí con este mismo número.';

  @override
  String get staffAppOnlyMessage =>
      'Esta app es para los profesores y el personal de la escuela. Alumnos y padres usan la app principal de la escuela.';

  @override
  String get teacherAppOnly => 'Para los profesores de la academia';

  @override
  String get teacherAppOnlyMessage =>
      'Esta app es para los profesores de la academia. Los estudiantes aprenden en la app principal.';

  @override
  String marketLateShort(int minutes) {
    return '~$minutes min de retraso';
  }

  @override
  String marketLateBanner(int minutes, String reason) {
    return 'Con unos $minutes min de retraso: $reason';
  }

  @override
  String get marketLateIncluded =>
      'Los tiempos de entrega y recogida ya lo incluyen.';

  @override
  String get marketLateDemand => 'alta demanda';

  @override
  String get marketLateCouriers => 'pocos repartidores';

  @override
  String get marketLateWeather => 'el clima';

  @override
  String get vendorLate => 'Con retraso';

  @override
  String get vendorLateTitle => '¿Vas con retraso?';

  @override
  String get vendorLateText =>
      'Sigue recibiendo pedidos y avisa a los clientes de que tardarás más. Sus tiempos de entrega y recogida incluyen los minutos extra.';

  @override
  String get vendorLateMinutes => 'Tiempo extra';

  @override
  String vendorLateExtra(int minutes) {
    return '+$minutes min';
  }

  @override
  String get vendorLateReason => 'Motivo';

  @override
  String get vendorLateDemand => 'Alta demanda';

  @override
  String get vendorLateCouriers => 'Pocos repartidores';

  @override
  String get vendorLateWeather => 'Clima';

  @override
  String get vendorLateOther => 'Otro motivo';

  @override
  String get vendorLateNote => 'Tu mensaje (lo ven los clientes)';

  @override
  String get vendorLateFor => 'Durante';

  @override
  String vendorLateForMinutes(int minutes) {
    return '$minutes min';
  }

  @override
  String vendorLateForHours(int hours) {
    String _temp0 = intl.Intl.pluralLogic(
      hours,
      locale: localeName,
      other: '$hours horas',
      one: '$hours hora',
    );
    return '$_temp0';
  }

  @override
  String get vendorLateUntilEnd => 'Hasta que lo termine';

  @override
  String get vendorLateSet => 'Avisar a los clientes';

  @override
  String get vendorLateEnd => 'Terminar el retraso';

  @override
  String vendorLateUntil(String time) {
    return 'Hasta las $time';
  }

  @override
  String get vendorHoursTitle => 'Horarios y días libres';

  @override
  String get vendorHoursNote =>
      'Los cambios se ven al instante en la app. El equipo de la app ve lo que cambiaste y puede revertirlo.';

  @override
  String get vendorHoursWeek => 'Cada semana';

  @override
  String get vendorHoursHint =>
      'Hasta dos turnos al día. Un día sin horario está cerrado; una hora de cierre anterior a la de apertura pasa de medianoche.';

  @override
  String get vendorHoursClosed => 'Cerrado';

  @override
  String get vendorHoursAdd => 'Añadir horario';

  @override
  String get vendorHoursRemove => 'Quitar';

  @override
  String get vendorPrepTitle => 'Tiempo de preparación';

  @override
  String get vendorPrepHint =>
      'Cuánto suele tardar un pedido. De ahí parten los tiempos de entrega y recogida de los clientes.';

  @override
  String get vendorDaysOff => 'Días libres';

  @override
  String get vendorDaysOffHint =>
      'Festivos y otros días en que cierras todo el día. Los clientes ven que está cerrado y cuándo vuelve a abrir.';

  @override
  String get vendorDaysOffNone => 'No hay días libres próximos.';

  @override
  String get vendorDaysOffAdd => 'Añadir días libres';

  @override
  String get vendorHoursSave => 'Guardar';

  @override
  String get vendorHoursSaved => 'Guardado. Los clientes ya lo ven.';

  @override
  String get signInWithUsername => 'Nombre de usuario';

  @override
  String get username => 'Nombre de usuario';

  @override
  String get usernameHint =>
      'De 3 a 30 letras, números, puntos o guiones bajos, empezando por una letra.';

  @override
  String get enterUsername =>
      'Elige un nombre de usuario de 3 a 30 letras, números, puntos o guiones bajos, que empiece por una letra.';

  @override
  String get signInIntroPasswordStudio => 'Inicia sesión con tu contraseña.';

  @override
  String get forgotPasswordTitle => '¿Olvidaste tu contraseña?';

  @override
  String get forgotPasswordIntro =>
      'Escribe el correo o el teléfono de tu cuenta. Te enviaremos un código para crear una contraseña nueva.';

  @override
  String get newPasswordTitle => 'Elige una contraseña nueva';

  @override
  String get newPassword => 'Nueva contraseña';

  @override
  String get confirmPassword => 'Repite la contraseña';

  @override
  String get passwordsDontMatch => 'Las contraseñas no coinciden.';

  @override
  String get saveAndSignIn => 'Guardar e iniciar sesión';

  @override
  String get signInWithCodeInstead => 'Iniciar sesión con un código';

  @override
  String get signInWithPasswordInstead => 'Iniciar sesión con contraseña';

  @override
  String get createAnAccount => 'Crear una cuenta';

  @override
  String get newHereQuestion => '¿Primera vez aquí?';

  @override
  String get createAccountIntroCode =>
      'Te enviaremos un código para verificar tu teléfono o correo y luego elegirás tu contraseña.';

  @override
  String get changePassword => 'Cambiar contraseña';

  @override
  String get currentPassword => 'Contraseña actual';

  @override
  String get enterCurrentPassword => 'Escribe tu contraseña actual.';

  @override
  String get passwordChanged =>
      'Tu contraseña se cambió. Se cerró la sesión en tus otros teléfonos.';

  @override
  String get showPassword => 'Mostrar contraseña';

  @override
  String get hidePassword => 'Ocultar contraseña';

  @override
  String newPasswordIntro(int min) {
    return 'Usa al menos $min caracteres. Se cerrará la sesión en tus otros teléfonos.';
  }

  @override
  String passwordTooShort(int min) {
    return 'Al menos $min caracteres';
  }

  @override
  String get accountMemberCard => 'Carné de miembro';

  @override
  String accountPointsWorth(String value) {
    return 'Vale $value';
  }

  @override
  String accountPointsToUse(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count puntos más y podrás usarlos',
      one: '$count punto más y podrás usarlos',
    );
    return '$_temp0';
  }

  @override
  String studioGreetingMorning(String name) {
    return 'Buenos días, $name';
  }

  @override
  String studioGreetingEvening(String name) {
    return 'Buenas noches, $name';
  }

  @override
  String get studioGreetingMorningAlone => 'Buenos días';

  @override
  String get studioGreetingEveningAlone => 'Buenas noches';

  @override
  String learningLessonOf(int current, int total) {
    return 'En curso · lección $current de $total';
  }

  @override
  String learningMinutesLeft(int minutes) {
    return 'Quedan $minutes min';
  }

  @override
  String get learningStreakTitle => 'Racha de aprendizaje';

  @override
  String learningStreakDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'días',
      one: 'día',
    );
    return '$_temp0';
  }

  @override
  String get learningLiveTitle => 'Clase en directo';

  @override
  String learningLiveNow(String time) {
    return 'Ahora · $time';
  }

  @override
  String learningLiveInMinutes(int minutes, String time) {
    return 'En $minutes min · $time';
  }

  @override
  String learningLiveInHours(int hours, String time) {
    return 'En $hours h · $time';
  }

  @override
  String learningLiveOn(String day, String time) {
    return '$day · $time';
  }

  @override
  String get learningWeekTitle => 'Esta semana';

  @override
  String learningWeekUp(int percent) {
    return '+$percent % respecto a la semana pasada';
  }

  @override
  String learningWeekDown(int percent) {
    return '−$percent % respecto a la semana pasada';
  }

  @override
  String learningHoursMinutes(int hours, int minutes) {
    return '$hours h $minutes min';
  }

  @override
  String learningMinutesOnly(int minutes) {
    return '$minutes min';
  }

  @override
  String learningLessonShort(int current, int total) {
    return 'Lección $current de $total';
  }

  @override
  String learningLiveAt(String time) {
    return 'EN DIRECTO A LAS $time';
  }

  @override
  String get learningLiveNowShort => 'EN DIRECTO';

  @override
  String get learningStreakShort => 'Racha';

  @override
  String itemRating(String rating) {
    return 'Calificación: $rating de 5';
  }

  @override
  String get exploreSearchHint => 'Curso, habilidad o profesor';

  @override
  String get freeCourses => 'Gratis';

  @override
  String get courseBadgeNew => 'Nuevo';

  @override
  String get courseBadgeBestseller => 'Más vendido';

  @override
  String get certifiedCertificate => 'Certificado acreditado';

  @override
  String get aboutCourse => 'Sobre el curso';

  @override
  String get courseQuestions => 'Preguntas';

  @override
  String saveShare(int percent) {
    return 'Ahorra $percent %';
  }

  @override
  String get joinNow => 'Inscribirme ya';

  @override
  String lessonsDoneOf(int done, int total) {
    return '$done de $total';
  }

  @override
  String certificatesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count certificados',
      one: '$count certificado',
    );
    return '$_temp0';
  }

  @override
  String get certificatesReady => 'Listos para descargar';

  @override
  String get myCoursesLearning => 'En curso';

  @override
  String get myCoursesFinished => 'Completados';

  @override
  String get myCoursesSaved => 'Guardados';

  @override
  String statCourses(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'cursos',
      one: 'curso',
    );
    return '$_temp0';
  }

  @override
  String statCertificates(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'certificados',
      one: 'certificado',
    );
    return '$_temp0';
  }

  @override
  String statHours(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'horas',
      one: 'hora',
    );
    return '$_temp0';
  }

  @override
  String get darkModeSwitch => 'Modo oscuro';

  @override
  String get lessonFiles => 'Archivos';

  @override
  String get lessonOverview => 'Resumen';

  @override
  String get upNext => 'A continuación';

  @override
  String get quizOpensAfter => 'Se abre tras esta lección';

  @override
  String get signInPhoneTitle => 'Entra con tu teléfono';

  @override
  String get signInEmailTitle => 'Entra con tu correo';

  @override
  String get signInCodeNote =>
      'Te enviamos un código para entrar, sin contraseña.';

  @override
  String get newAccountShort => 'Cuenta nueva';

  @override
  String get signInCodeShort => 'Código';

  @override
  String get emailShort => 'Correo';

  @override
  String get verificationCodeTitle => 'Código de verificación';

  @override
  String codeSentDigits(int count, String number) {
    return 'Enviamos un código de $count dígitos a $number';
  }

  @override
  String get didntGetCode => '¿No te llegó?';

  @override
  String get resendCode => 'Reenviar';

  @override
  String get confirmAndSignIn => 'Confirmar e iniciar sesión';

  @override
  String get courseCartTitle => 'Carrito';

  @override
  String courseCartCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count cursos',
      one: '$count curso',
    );
    return '$_temp0';
  }

  @override
  String get courseCartEmpty => 'Aquí aparecen los cursos que elijas.';

  @override
  String get subtotalShort => 'Subtotal';

  @override
  String payAmountSecurely(String amount) {
    return 'Pagar $amount de forma segura';
  }

  @override
  String get cardAtCheckout =>
      'Introduces tu tarjeta en la página de pago segura';

  @override
  String get chooseCard => 'Elegir una tarjeta';

  @override
  String get anotherCard => 'Otra tarjeta en la página de pago';

  @override
  String get webPageMediaRefused =>
      'Permite la cámara y el micrófono en la configuración del teléfono para que esta página pueda usarlos.';

  @override
  String get launchWelcome => 'Te damos la bienvenida a';

  @override
  String liveOrderPlaced(String place) {
    return 'Tu pedido está en $place';
  }

  @override
  String liveOrderCooking(String place, String dish) {
    return '$place está preparando tu $dish';
  }

  @override
  String liveOrderReady(String dish) {
    return 'Tu $dish está listo para el repartidor';
  }

  @override
  String liveOrderOnTheWay(String dish) {
    return 'Tu $dish va en camino';
  }

  @override
  String liveOrderPicking(String place) {
    return '$place está preparando tu pedido';
  }

  @override
  String liveMarketReady(String place) {
    return 'Tu pedido de $place está listo';
  }

  @override
  String liveMarketOnTheWay(String place) {
    return 'Tu pedido de $place va en camino';
  }

  @override
  String get liveOrderMin => 'min';

  @override
  String marketMinutes(String min) {
    return '$min min';
  }

  @override
  String studioTrackWaiting(String reference) {
    return '$reference espera un repartidor';
  }

  @override
  String studioTrackAssigned(String reference) {
    return '$reference ya tiene repartidor';
  }

  @override
  String studioTrackPickedUp(String reference) {
    return '$reference ya se recogió';
  }

  @override
  String studioTrackOnTheWay(String reference) {
    return '$reference está en camino';
  }

  @override
  String studioTrackBringing(String courier, String place) {
    return '$courier lo lleva a $place';
  }

  @override
  String studioTrackTo(String place) {
    return 'A $place';
  }

  @override
  String get studioTrackButton => 'Seguir';

  @override
  String studioRideArriving(int minutes) {
    return 'Llega en $minutes min';
  }

  @override
  String get studioRideComing => 'Tu conductor viene en camino';

  @override
  String get studioRideHere => 'Tu conductor ya llegó';

  @override
  String studioRideOnBoard(String place) {
    return 'En camino a $place';
  }

  @override
  String get studioRideSearching => 'Buscando tu conductor';

  @override
  String studioRideCall(String name) {
    return 'Llamar a $name';
  }

  @override
  String studioSchoolMorning(String name) {
    return 'Buenos días,\nfamilia de $name';
  }

  @override
  String studioSchoolEvening(String name) {
    return 'Buenas noches,\nfamilia de $name';
  }

  @override
  String studioSchoolCheckedIn(String name, String time) {
    return '$name entró a las $time';
  }

  @override
  String studioSchoolLeft(String name, String time) {
    return '$name salió a las $time';
  }

  @override
  String studioSchoolNotYet(String name) {
    return '$name aún no está en la escuela';
  }

  @override
  String studioSchoolAway(String name) {
    return '$name no asiste hoy';
  }

  @override
  String get studioSchoolOnTime => 'A tiempo · la puerta';

  @override
  String get studioSchoolLate => 'Tarde · la puerta';

  @override
  String studioSchoolNow(String subject, String teacher) {
    return 'Ahora · $subject con $teacher';
  }

  @override
  String studioSchoolNowAlone(String subject) {
    return 'Ahora · $subject';
  }

  @override
  String studioSchoolNext(String subject, String time) {
    return 'Siguiente: $subject a las $time';
  }

  @override
  String studioSchoolFirst(String subject, String time) {
    return 'Primero · $subject a las $time';
  }

  @override
  String get studioSchoolLastLesson => 'Última clase del día';

  @override
  String get studioSchoolLessonsOver => 'Las clases de hoy terminaron';

  @override
  String studioSchoolLessonsEnded(String time) {
    return 'La última terminó a las $time';
  }

  @override
  String studioSchoolBusLeaves(String time) {
    return 'El autobús a casa sale a las $time';
  }

  @override
  String studioSchoolBusComing(String minutes) {
    return 'El autobús va en camino · $minutes min';
  }

  @override
  String studioSchoolBusRoute(String route, String stop) {
    return '$route · parada $stop';
  }

  @override
  String studioSchoolOnBus(String name) {
    return '$name está en el autobús';
  }

  @override
  String get studioSchoolFollowBus => 'Seguir el autobús';

  @override
  String get studioSchoolMinutes => 'min';

  @override
  String get studioSchoolDayOff => 'Hoy no hay clases';

  @override
  String get travelTabExplore => 'Explorar';

  @override
  String get travelTabStays => 'Estancias';

  @override
  String get travelTabFlights => 'Vuelos';

  @override
  String get travelTabTrips => 'Viajes';

  @override
  String get travelTabSaved => 'Guardados';

  @override
  String get travelTabBookings => 'Reservas';

  @override
  String get travelTabAlerts => 'Alertas';

  @override
  String get travelTabSearch => 'Buscar';

  @override
  String get travelTabHelp => 'Ayuda';

  @override
  String get travelMorning => 'Buenos días';

  @override
  String get travelAfternoon => 'Buenas tardes';

  @override
  String get travelEvening => 'Buenas noches';

  @override
  String travelGreeting(String part, String name) {
    return '$part, $name';
  }

  @override
  String get travelExploreTitle => '¿Dónde empieza la próxima historia?';

  @override
  String get travelHeroPhoto => 'Un destino para viajar';

  @override
  String get travelStayFlight => 'Estancia + vuelo';

  @override
  String get travelFrom => 'Origen';

  @override
  String get travelTo => 'Destino';

  @override
  String get travelWhereTo => '¿A dónde vas?';

  @override
  String get travelAnywhere => 'A cualquier lugar';

  @override
  String get travelDates => 'Fechas';

  @override
  String travelDatesNights(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Fechas · $count noches',
      one: 'Fechas · $count noche',
    );
    return '$_temp0';
  }

  @override
  String get travelTravellers => 'Viajeros';

  @override
  String get travelGuestsLabel => 'Huéspedes';

  @override
  String get travelRoomsLabel => 'Habitaciones';

  @override
  String get travelTravellersLabel => 'Viajeros';

  @override
  String get travelPeopleLabel => 'Personas';

  @override
  String get travelNightsLabel => 'Noches';

  @override
  String get travelFindTrip => 'Buscar mi viaje';

  @override
  String get travelSearchStays => 'Buscar estancias';

  @override
  String get travelSearchFlights => 'Buscar vuelos';

  @override
  String get travelTogether => 'Vuelo + hotel juntos';

  @override
  String get travelOneBooking => 'una reserva, un precio';

  @override
  String get travelTrending => 'Tendencias del mes';

  @override
  String get travelSeeAll => 'Ver todo';

  @override
  String travelTripFrom(String price) {
    return 'Estancia + vuelo desde $price';
  }

  @override
  String travelNightFrom(String price) {
    return 'Estancias desde $price la noche';
  }

  @override
  String travelHotelsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count hoteles',
      one: '$count hotel',
    );
    return '$_temp0';
  }

  @override
  String travelAlertDropped(String route, String amount) {
    return '$route bajó $amount';
  }

  @override
  String travelAlertNow(String price) {
    return 'Tu alerta · ahora desde $price';
  }

  @override
  String get travelPriceAlerts => 'Alertas de precio';

  @override
  String get travelMember => 'Miembro';

  @override
  String travelMemberPrices(int percent) {
    return 'Precios para miembros · −$percent %';
  }

  @override
  String travelMemberOff(int percent) {
    return 'Precio para miembros · −$percent %';
  }

  @override
  String get travelMemberPrice => 'Precio para miembros';

  @override
  String get travelStaysTitle => 'Vive una estancia';

  @override
  String get travelStaysTitleEnd => 'inolvidable.';

  @override
  String get travelFlightsTitle => 'Todo el cielo,';

  @override
  String get travelFlightsTitleEnd => 'en una búsqueda.';

  @override
  String get travelAll => 'Todo';

  @override
  String travelFeaturedIn(String city) {
    return 'Destacado · $city';
  }

  @override
  String travelPerNight(String price) {
    return '$price / noche';
  }

  @override
  String get travelReturn => 'Ida y vuelta';

  @override
  String get travelOneWay => 'Solo ida';

  @override
  String get travelDepart => 'Ida';

  @override
  String get travelSwap => 'Intercambiar';

  @override
  String get travelDirectOnly => 'Solo directos';

  @override
  String travelAdults(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count adultos',
      one: '$count adulto',
    );
    return '$_temp0';
  }

  @override
  String travelAdultsEconomy(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count adultos · Turista',
      one: '$count adulto · Turista',
    );
    return '$_temp0';
  }

  @override
  String travelGuests(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count huéspedes',
      one: '$count huésped',
    );
    return '$_temp0';
  }

  @override
  String travelRooms(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count habitaciones',
      one: '$count habitación',
    );
    return '$_temp0';
  }

  @override
  String travelGuestsRooms(int guests, int rooms) {
    String _temp0 = intl.Intl.pluralLogic(
      rooms,
      locale: localeName,
      other: '$guests · $rooms habitaciones',
      one: '$guests · $rooms habitación',
    );
    return '$_temp0';
  }

  @override
  String travelPeople(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count personas',
      one: '$count persona',
    );
    return '$_temp0';
  }

  @override
  String travelTravellersCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count viajeros',
      one: '$count viajero',
    );
    return '$_temp0';
  }

  @override
  String travelNights(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count noches',
      one: '$count noche',
    );
    return '$_temp0';
  }

  @override
  String get travelPickDates => 'Elige tus fechas para ver los precios.';

  @override
  String get travelLess => 'Menos';

  @override
  String get travelMore => 'Más';

  @override
  String get travelDone => 'Listo';

  @override
  String get travelChoose => 'Elegir';

  @override
  String get travelSearchPlaces => 'Ciudad o aeropuerto';

  @override
  String get travelNoPlaces => 'Sin coincidencias. Prueba con otro nombre.';

  @override
  String get travelAmenityPool => 'Piscina';

  @override
  String get travelAmenitySpa => 'Spa';

  @override
  String get travelAmenityWifi => 'Wi-Fi gratis';

  @override
  String get travelAmenityBreakfast => 'Desayuno';

  @override
  String get travelAmenityShuttle => 'Traslado al aeropuerto';

  @override
  String get travelAmenityGym => 'Gimnasio';

  @override
  String get travelAmenityParking => 'Estacionamiento';

  @override
  String get travelAmenityBeach => 'Playa';

  @override
  String get travelAmenityRestaurant => 'Restaurante';

  @override
  String get travelAmenityBar => 'Bar';

  @override
  String get travelAmenityAirConditioning => 'Aire acondicionado';

  @override
  String get travelAmenityFamily => 'Habitaciones familiares';

  @override
  String get travelAmenityPets => 'Se admiten mascotas';

  @override
  String get travelAmenityAccessible => 'Accesible';

  @override
  String get travelAmenityKitchen => 'Cocina';

  @override
  String get travelAmenityView => 'Vistas';

  @override
  String get travelKindResort => 'Resort';

  @override
  String get travelKindBoutique => 'Hotel boutique';

  @override
  String get travelKindApartments => 'Apartamentos';

  @override
  String get travelKindVilla => 'Villa';

  @override
  String get travelKindHostel => 'Hostal';

  @override
  String get travelKindGuesthouse => 'Casa de huéspedes';

  @override
  String get travelKindHotel => 'Hotel';

  @override
  String get travelBoardBreakfast => 'Desayuno incluido';

  @override
  String get travelBoardHalf => 'Media pensión';

  @override
  String get travelBoardFull => 'Pensión completa';

  @override
  String get travelBoardAll => 'Todo incluido';

  @override
  String get travelBoardRoomOnly => 'Solo alojamiento';

  @override
  String get travelStatusOnTime => 'A tiempo';

  @override
  String get travelStatusDelayed => 'Retrasado';

  @override
  String get travelStatusBoarding => 'Embarcando';

  @override
  String get travelStatusDeparted => 'Despegó';

  @override
  String get travelStatusLanded => 'Aterrizó';

  @override
  String get travelStatusCancelled => 'Cancelada';

  @override
  String get travelStatusScheduled => 'Programado';

  @override
  String get travelRequestLate => 'Llegada tardía';

  @override
  String get travelRequestEarly => 'Llegada anticipada';

  @override
  String get travelRequestHighFloor => 'Piso alto';

  @override
  String get travelRequestQuiet => 'Habitación tranquila';

  @override
  String get travelRequestPickup => 'Recogida en el aeropuerto';

  @override
  String get travelRequestTwin => 'Dos camas individuales';

  @override
  String get travelRequestAccessible => 'Habitación accesible';

  @override
  String travelLineNights(int count, String unit) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count noches × $unit',
      one: '$count noche × $unit',
    );
    return '$_temp0';
  }

  @override
  String travelLineFare(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Tarifa · $count viajeros',
      one: 'Tarifa · $count viajero',
    );
    return '$_temp0';
  }

  @override
  String get travelLineSeats => 'Asientos';

  @override
  String travelLineBags(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count maletas extra',
      one: '$count maleta extra',
    );
    return '$_temp0';
  }

  @override
  String travelLineMeals(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count comidas',
      one: '$count comida',
    );
    return '$_temp0';
  }

  @override
  String get travelLineTransfer => 'Traslado al aeropuerto';

  @override
  String get travelLineTaxes => 'Impuestos y tasas';

  @override
  String get travelLineMember => 'Precio para miembros';

  @override
  String get travelLineBundle => 'Ahorro por estancia + vuelo';

  @override
  String get travelLineChangeFee => 'Cargo por cambio';

  @override
  String get travelSaveHotel => 'Guardar';

  @override
  String get travelUnsave => 'Quitar de guardados';

  @override
  String get travelScoreExceptional => 'Excepcional';

  @override
  String get travelScoreSuperb => 'Fantástico';

  @override
  String get travelScoreVeryGood => 'Muy bueno';

  @override
  String get travelScoreGood => 'Bueno';

  @override
  String get travelScorePleasant => 'Agradable';

  @override
  String travelReviews(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count reseñas',
      one: '$count reseña',
    );
    return '$_temp0';
  }

  @override
  String travelStars(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count estrellas',
      one: '$count estrella',
    );
    return '$_temp0';
  }

  @override
  String get travelFreeCancellation => 'Cancelación gratis';

  @override
  String travelNightsTaxes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count noches, impuestos incluidos',
      one: '$count noche, impuestos incluidos',
    );
    return '$_temp0';
  }

  @override
  String travelNightsAtHotel(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count noches · pago en el hotel',
      one: '$count noche · pago en el hotel',
    );
    return '$_temp0';
  }

  @override
  String get travelANight => 'por noche';

  @override
  String travelStaysCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count estancias',
      one: '$count estancia',
      zero: 'No hay estancias',
    );
    return '$_temp0';
  }

  @override
  String travelSortedBy(String sort) {
    return 'ordenado por $sort';
  }

  @override
  String get travelSort => 'Ordenar';

  @override
  String get travelSortRecommended => 'Recomendados';

  @override
  String get travelSortPrice => 'Precio más bajo';

  @override
  String get travelSortScore => 'Puntuación de huéspedes';

  @override
  String get travelSortStars => 'Estrellas';

  @override
  String get travelSuperbPlus => 'Fantástico 9+';

  @override
  String get travelShowMap => 'Mapa';

  @override
  String get travelBackToList => 'Lista';

  @override
  String travelMapCount(int count, int nights) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count estancias · totales por $nights noches',
      one: '$count estancia · totales por $nights noches',
      zero: 'No hay estancias',
    );
    return '$_temp0';
  }

  @override
  String travelPinNights(String price, int nights) {
    String _temp0 = intl.Intl.pluralLogic(
      nights,
      locale: localeName,
      other: '$price · $nights noches',
      one: '$price · $nights noche',
    );
    return '$_temp0';
  }

  @override
  String get travelView => 'Ver';

  @override
  String travelPhotosCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count fotos',
      one: '$count foto',
    );
    return '$_temp0';
  }

  @override
  String travelQuoteBy(String name, String stayed) {
    return '$name · estancia: $stayed';
  }

  @override
  String get travelOverall => 'General';

  @override
  String get travelScoreStaff => 'Personal';

  @override
  String get travelScoreClean => 'Limpieza';

  @override
  String get travelScoreLocation => 'Ubicación';

  @override
  String get travelScoreValue => 'Relación calidad-precio';

  @override
  String travelCheckInOut(String checkIn, String checkOut) {
    return 'Entrada desde las $checkIn · salida antes de las $checkOut';
  }

  @override
  String get travelChooseRoom => 'Elegir habitación';

  @override
  String get travelChooseYourRoom => 'Elige tu habitación';

  @override
  String get travelFromANight => 'desde, por noche';

  @override
  String travelSleeps(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Para $count personas',
      one: 'Para $count persona',
    );
    return '$_temp0';
  }

  @override
  String travelLeftAtPrice(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Quedan $count a este precio',
      one: 'Queda $count a este precio',
    );
    return '$_temp0';
  }

  @override
  String get travelMostChosen => 'La más elegida';

  @override
  String get travelSoldOut => 'Agotado para tus fechas';

  @override
  String get travelNoRooms =>
      'No hay habitaciones disponibles en estas fechas.';

  @override
  String get travelNonRefundable => 'No reembolsable';

  @override
  String travelFreeCancelUntil(String day) {
    return 'Cancelación gratis hasta el $day';
  }

  @override
  String get travelPayNowOrAtHotel => 'Paga ahora o en el hotel';

  @override
  String get travelPayAtHotel => 'Pagar en el hotel';

  @override
  String get travelPayNow => 'Pagar ahora';

  @override
  String get travelReserve => 'Reservar';

  @override
  String get travelTotalPrice => 'Precio total';

  @override
  String get travelNoStays => 'No se encontraron estancias';

  @override
  String get travelNoStaysText => 'Prueba otras fechas o menos filtros.';

  @override
  String get travelNoSaved => 'Aún no has guardado nada';

  @override
  String get travelNoSavedText =>
      'Toca el corazón de una estancia para guardarla aquí.';

  @override
  String get travelSavedSignIn =>
      'Inicia sesión para ver tus estancias guardadas';

  @override
  String get travelSavedSignInText =>
      'Tus estancias guardadas te siguen en todos tus teléfonos.';

  @override
  String get travelMessageHotel => 'Escribir al hotel';

  @override
  String get travelDirect => 'Directo';

  @override
  String travelStops(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count escalas',
      one: '$count escala',
    );
    return '$_temp0';
  }

  @override
  String travelStopsVia(int count, String via) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count escalas · $via',
      one: '$count escala · $via',
    );
    return '$_temp0';
  }

  @override
  String travelViaTime(String via, String time) {
    return 'vía $via · $time';
  }

  @override
  String travelDuration(int hours, String minutes) {
    return '$hours h $minutes min';
  }

  @override
  String travelBothWays(String stops) {
    return '$stops en ambos trayectos';
  }

  @override
  String get travelCalendar => 'Calendario';

  @override
  String get travelPriceGraph => 'Gráfico de precios';

  @override
  String travelReturnPricesFor(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Precios ida y vuelta para $count · Turista',
      one: 'Precios ida y vuelta para $count · Turista',
    );
    return '$_temp0';
  }

  @override
  String travelOneWayPricesFor(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Precios solo ida para $count · Turista',
      one: 'Precios solo ida para $count · Turista',
    );
    return '$_temp0';
  }

  @override
  String get travelPreviousMonth => 'Mes anterior';

  @override
  String get travelNextMonth => 'Mes siguiente';

  @override
  String get travelLowest => 'Más bajo';

  @override
  String get travelAverage => 'Medio';

  @override
  String get travelHigher => 'Más alto';

  @override
  String travelLeaveInstead(String day, String saving) {
    return 'Sal el $day y ahorra $saving';
  }

  @override
  String travelSameNights(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Las mismas $count noches',
      one: 'La misma $count noche',
    );
    return '$_temp0';
  }

  @override
  String travelFromPerPerson(String price) {
    return 'desde $price por persona';
  }

  @override
  String get travelShowFlights => 'Ver vuelos';

  @override
  String get travelNoFlightsMonth => 'No hay vuelos este mes';

  @override
  String get travelPricesAre => 'Los precios están';

  @override
  String get travelLow => 'bajos';

  @override
  String get travelHigh => 'altos';

  @override
  String get travelTypical => 'normales';

  @override
  String get travelForYourDates => 'para tus fechas';

  @override
  String travelUsually(String from, String to) {
    return 'Lo habitual es de $from a $to en estas fechas';
  }

  @override
  String get travelBest => 'Mejor';

  @override
  String get travelCheapest => 'Más barato';

  @override
  String get travelFastest => 'Más rápido';

  @override
  String get travelTrack => 'Seguir';

  @override
  String get travelTracking => 'Te avisaremos cuando baje el precio.';

  @override
  String get travelSignInToWatch => 'Inicia sesión para seguir precios.';

  @override
  String get travelPerPerson => 'por persona';

  @override
  String get travelPerPersonReturn => 'por persona, ida y vuelta';

  @override
  String get travelFreeChanges => 'Cambios gratis';

  @override
  String get travelCabinOnly => 'Solo equipaje de mano';

  @override
  String travelCabinBag(int kg) {
    return 'De mano + maleta de $kg kg';
  }

  @override
  String get travelNoFlights => 'No se encontraron vuelos';

  @override
  String get travelNoFlightsText => 'Prueba otras fechas u otro aeropuerto.';

  @override
  String get travelOut => 'Ida';

  @override
  String get travelWifi => 'Wi-Fi';

  @override
  String get travelMeal => 'Comida';

  @override
  String travelTerminal(String terminal) {
    return 'Terminal $terminal';
  }

  @override
  String get travelChooseFare => 'Elige tu tarifa';

  @override
  String get travelBestValue => 'Mejor opción';

  @override
  String travelSeatsLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Quedan $count asientos',
      one: 'Queda $count asiento',
    );
    return '$_temp0';
  }

  @override
  String travelCabinKg(int kg) {
    return 'Equipaje de mano de $kg kg';
  }

  @override
  String travelBagsKg(int count, int kg) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count maletas facturadas · $kg kg cada una',
      one: '$count maleta facturada · $kg kg',
    );
    return '$_temp0';
  }

  @override
  String get travelNoCheckedBag => 'Sin maleta facturada';

  @override
  String travelChangeFor(String fee) {
    return 'Cambios por $fee';
  }

  @override
  String get travelNoChanges => 'Sin cambios';

  @override
  String get travelFullRefund => 'Reembolso total';

  @override
  String get travelRefundAtFee => 'Reembolso con cargo';

  @override
  String get travelNoRefund => 'Sin reembolso';

  @override
  String get travelAnySeat => 'Cualquier asiento incluido';

  @override
  String get travelStandardSeat => 'Asiento estándar incluido';

  @override
  String get travelSeatAtFee => 'Asiento de pago';

  @override
  String travelFareTravellers(String fare, int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$fare · $count viajeros',
      one: '$fare · $count viajero',
    );
    return '$_temp0';
  }

  @override
  String get travelChooseSeats => 'Elegir asientos';

  @override
  String get travelContinue => 'Continuar';

  @override
  String get travelChooseFlightFirst => 'Elige primero un vuelo';

  @override
  String travelSeatsOn(String route) {
    return 'Asientos · $route';
  }

  @override
  String get travelSeatsAtAirport =>
      'En este vuelo los asientos se asignan en el aeropuerto';

  @override
  String get travelFree => 'Libre';

  @override
  String get travelTaken => 'Ocupado';

  @override
  String travelExtraLegroom(String price) {
    return 'Más espacio para las piernas · $price';
  }

  @override
  String travelSeatTaken(String id) {
    return '$id, ocupado';
  }

  @override
  String travelSeatExtra(String id) {
    return '$id, más espacio para las piernas';
  }

  @override
  String travelSeatFee(String price) {
    return 'Elegir asiento cuesta $price en esta tarifa';
  }

  @override
  String get travelSeatsNext =>
      'Puedes saltarte este paso: los asientos se asignan al facturar.';

  @override
  String get travelBagsMeals => 'Equipaje y comidas';

  @override
  String get travelBagsMealsText =>
      'Añádelos ahora, más baratos que en el aeropuerto.';

  @override
  String get travelExtraBags => 'Maletas facturadas extra';

  @override
  String travelExtraBagsText(int legs) {
    String _temp0 = intl.Intl.pluralLogic(
      legs,
      locale: localeName,
      other: 'Por cada vuelo, por maleta',
      one: 'Para el vuelo, por maleta',
    );
    return '$_temp0';
  }

  @override
  String get travelMeals => 'Comidas';

  @override
  String travelMealsText(int legs) {
    String _temp0 = intl.Intl.pluralLogic(
      legs,
      locale: localeName,
      other: 'Una comida caliente en cada vuelo',
      one: 'Una comida caliente en el vuelo',
    );
    return '$_temp0';
  }

  @override
  String get travelAtAirport => 'En el aeropuerto';

  @override
  String get travelNoTripFlight =>
      'No hay vuelos en estas fechas. Prueba otras.';

  @override
  String get travelNoTripStay =>
      'No hay alojamientos disponibles en esa ciudad en estas fechas.';

  @override
  String get travelWatchTrip => 'Seguir el precio de este viaje';

  @override
  String get travelOnePrice => 'Un solo precio';

  @override
  String travelOnePriceText(int count, int nights) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count viajeros · vuelos, $nights noches de estancia e impuestos',
      one: '$count viajero · vuelos, $nights noches de estancia e impuestos',
    );
    return '$_temp0';
  }

  @override
  String travelSave(String amount) {
    return 'Ahorra $amount';
  }

  @override
  String get travelChange => 'Cambiar';

  @override
  String travelBagIncluded(int kg) {
    return 'Maleta de $kg kg incluida';
  }

  @override
  String get travelStay => 'Estancia';

  @override
  String get travelTransfer => 'Traslado al aeropuerto';

  @override
  String travelTotalFor(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Total para $count viajeros',
      one: 'Total para $count viajero',
    );
    return '$_temp0';
  }

  @override
  String get travelReserveTrip => 'Reservar viaje';

  @override
  String get travelConfirmPay => 'Confirmar y pagar';

  @override
  String get travelSecureCheckout => 'Pago seguro';

  @override
  String get travelGuest => 'Huésped';

  @override
  String get travelTravellersAsPassport => 'Viajeros, como en el pasaporte';

  @override
  String get travelSavedTraveller => 'Guardado';

  @override
  String travelFirstName(int n) {
    return 'Nombre (viajero $n)';
  }

  @override
  String get travelLastName => 'Apellidos';

  @override
  String get travelNamesNeeded => 'Escribe el nombre de cada viajero.';

  @override
  String get travelAtHotelText => 'Ahora no pagas nada. Pagas en el hotel.';

  @override
  String get travelPayNowText => 'Después pagas en la página de pago segura.';

  @override
  String get travelConfirmAtHotel => 'Confirmar reserva';

  @override
  String travelConfirmAndPay(String total) {
    return 'Confirmar y pagar $total';
  }

  @override
  String get travelTotal => 'Total';

  @override
  String travelFreeCancelUntilHotel(String day) {
    return 'Cancelación gratis hasta el $day · reembolso total';
  }

  @override
  String get travelBooked => 'Reservado. ¡Buen viaje!';

  @override
  String get travelTripsSignIn => 'Inicia sesión para ver tus viajes';

  @override
  String get travelBookingsSignIn => 'Inicia sesión para ver tus reservas';

  @override
  String get travelTripsSignInText =>
      'Tus reservas, tarjetas de embarque y cambios, en un solo lugar.';

  @override
  String get travelNoTrips => 'Aún no hay viajes';

  @override
  String get travelNoTripsText => 'Cuando reserves, tu viaje aparecerá aquí.';

  @override
  String get travelAwaitingPayment => 'Pendiente de pago';

  @override
  String get travelCancelled => 'Cancelado';

  @override
  String get travelCompleted => 'Completados';

  @override
  String get travelConfirmed => 'Confirmada';

  @override
  String get travelCheckIn => 'Check-in';

  @override
  String get travelBack => 'Atrás';

  @override
  String travelTripsUpcoming(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Tu próximo viaje · $count por venir',
      one: 'Tu próximo viaje',
    );
    return '$_temp0';
  }

  @override
  String get travelManage => 'Gestionar reserva';

  @override
  String travelStartsIn(int days, int hours) {
    String _temp0 = intl.Intl.pluralLogic(
      days,
      locale: localeName,
      other: 'Empieza en $days días y $hours h',
      one: 'Empieza en $days día y $hours h',
      zero: 'Empieza en $hours h',
    );
    return '$_temp0';
  }

  @override
  String travelPayDue(String amount) {
    return 'Pagar $amount';
  }

  @override
  String get travelReviewStay => 'Valorar tu estancia';

  @override
  String get travelTerminalLabel => 'Terminal';

  @override
  String get travelGate => 'Puerta';

  @override
  String get travelSeatsLabel => 'Asientos';

  @override
  String get travelBoards => 'Embarque';

  @override
  String get travelBoardingPasses => 'Tarjetas de embarque';

  @override
  String get travelPassesLater => 'Están disponibles 48 horas antes del vuelo.';

  @override
  String travelPassOf(int n, int total) {
    return '$n de $total';
  }

  @override
  String travelGateStatus(String gate, String status) {
    return 'Puerta $gate · $status';
  }

  @override
  String get travelSeat => 'Asiento';

  @override
  String get travelGroup => 'Grupo';

  @override
  String get travelPassenger => 'Pasajero';

  @override
  String get travelClass => 'Tarifa';

  @override
  String get travelPassCode => 'Código de la tarjeta de embarque';

  @override
  String get travelWorksOffline => 'Funciona sin conexión';

  @override
  String get travelKeptOffline =>
      'Guardada en este teléfono: se ve sin conexión.';

  @override
  String get travelChangeSeat => 'Cambiar asiento';

  @override
  String travelPaid(String amount) {
    return 'Pagado: $amount';
  }

  @override
  String travelDue(String amount) {
    return 'A pagar: $amount';
  }

  @override
  String travelRefund(String amount) {
    return 'Reembolso: $amount';
  }

  @override
  String get travelChangeDates => 'Cambiar fechas';

  @override
  String get travelChangeDatesText =>
      'La misma habitación, si está libre en las fechas nuevas.';

  @override
  String get travelChanged => 'Tu reserva se cambió.';

  @override
  String travelChangeSeatOn(String number) {
    return 'Cambiar asientos en el $number';
  }

  @override
  String travelSeatsOf(String seats) {
    return 'Asientos: $seats';
  }

  @override
  String get travelCancelTitle => '¿Cancelar esta reserva?';

  @override
  String get travelCancelNoRefund => 'Esta reserva no tiene reembolso.';

  @override
  String travelCancelRefund(String amount) {
    return 'Recibirás $amount de vuelta.';
  }

  @override
  String get travelCancelBooking => 'Cancelar reserva';

  @override
  String get travelCancelledDone => 'Tu reserva está cancelada.';

  @override
  String travelCancelledRefund(String amount) {
    return 'Cancelada · $amount reembolsados';
  }

  @override
  String travelTravellerN(int n) {
    return 'Viajero $n';
  }

  @override
  String get travelTripCouple => 'En pareja';

  @override
  String get travelTripFamily => 'En familia';

  @override
  String get travelTripFriends => 'Con amigos';

  @override
  String get travelTripSolo => 'En solitario';

  @override
  String get travelTripBusiness => 'Negocios';

  @override
  String get travelReviewWords => 'Unas palabras para otros huéspedes';

  @override
  String get travelSendReview => 'Enviar reseña';

  @override
  String get travelThanksReview => 'Gracias por tu reseña.';

  @override
  String get travelAlertsSignIn => 'Inicia sesión para seguir precios';

  @override
  String get travelAlertsSignInText =>
      'Vigilamos las rutas que elijas y te avisamos cuando bajen de precio.';

  @override
  String get travelAlertsEyebrow => 'Nosotros vigilamos, tú descansas';

  @override
  String get travelNewAlert => 'Nueva';

  @override
  String get travelNoAlerts => 'Aún no hay alertas de precio';

  @override
  String get travelNoAlertsText =>
      'Sigue una ruta y te avisaremos cuando baje de precio.';

  @override
  String travelAnywhereUnder(String price) {
    return 'A cualquier lugar por menos de $price';
  }

  @override
  String travelStayAndFlightTo(String city) {
    return '$city · estancia + vuelo';
  }

  @override
  String travelFromCity(String city) {
    return 'Desde $city';
  }

  @override
  String get travelAnyDates => 'cualquier fecha';

  @override
  String travelAnyDatesIn(String month) {
    return 'cualquier fecha de $month';
  }

  @override
  String travelChangeSince(String change) {
    return '$change hasta ahora';
  }

  @override
  String get travelNothingOnSale => 'Ahora mismo no hay ofertas';

  @override
  String get travelFewSeatsAtPrice => 'Quedan pocos asientos a este precio.';

  @override
  String get travelPriceDropped => 'El precio bajó.';

  @override
  String get travelWeWatch =>
      'Revisamos el precio cada día y te avisamos cuando baja.';

  @override
  String get travelGoodTimeToBook => 'Buen momento para reservar.';

  @override
  String get travelSeeTrip => 'Ver el viaje';

  @override
  String get travelSeeFlights => 'Ver vuelos';

  @override
  String travelNewMatches(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count nuevas',
      one: '$count nueva',
      zero: 'Aún ninguna',
    );
    return '$_temp0';
  }

  @override
  String get travelStopWatching => 'Dejar de seguir';

  @override
  String get travelChooseRoute => 'Elige la ruta que quieres seguir.';

  @override
  String get travelChooseMax => 'Escribe lo máximo que pagarías.';

  @override
  String get travelAlertRoute => 'Ruta';

  @override
  String get travelAlertTrip => 'Estancia + vuelo';

  @override
  String get travelAlertAnywhere => 'A cualquier lugar';

  @override
  String travelMaxPrice(String currency) {
    return 'Precio máximo ($currency)';
  }

  @override
  String get travelWhen => 'Cuándo';

  @override
  String get travelWatchPrice => 'Seguir el precio';

  @override
  String get travelTravellersCabin => 'Viajeros y cabina';

  @override
  String studioStoryOf(int index, int total) {
    return 'Historia $index de $total';
  }

  @override
  String get studioStoryOpen => 'Abrir';

  @override
  String get studioTickerPaused => 'En pausa';

  @override
  String get studioVideoPlay => 'Reproducir el video';

  @override
  String get studioVideoPause => 'Pausar el video';

  @override
  String studioCompareLabel(String before, String after) {
    return 'Antes y después: $before y $after';
  }

  @override
  String get studioCompareHandle => 'Desliza para comparar';

  @override
  String get studioPremiumMonthly => 'Mensual';

  @override
  String get studioPremiumYearly => 'Anual';

  @override
  String get studioPremiumPerMonth => '/ mes';

  @override
  String get studioPremiumPerYear => '/ año';

  @override
  String get studioPremiumPopular => 'El más popular';

  @override
  String studioPremiumStars(int rating) {
    return '$rating de 5 estrellas';
  }

  @override
  String studioPremiumProgress(String label, int value) {
    return '$label: $value por ciento';
  }

  @override
  String studioPremiumStep(int number, int count) {
    return 'Paso $number de $count';
  }

  @override
  String get studioPremiumCurrentStep => 'Paso actual';

  @override
  String get studioMapSign => 'TAXI';

  @override
  String studioMapMinutes(int minutes) {
    return '$minutes min';
  }

  @override
  String get studioMapPickup => 'Recogida';

  @override
  String studioMapEta(String name, int minutes) {
    return '$name · $minutes min';
  }

  @override
  String get studioTripNext => 'Tu próximo viaje';

  @override
  String studioTripIn(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'En $count días',
      one: 'En $count día',
      zero: 'Hoy',
    );
    return '$_temp0';
  }

  @override
  String studioTripDaysTo(int count, String city) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'días para $city',
      one: 'día para $city',
    );
    return '$_temp0';
  }

  @override
  String studioTripStay(String nights, String hotel) {
    return '$nights en $hotel';
  }

  @override
  String get studioTripTransfer => 'Traslado';

  @override
  String get studioTripPass => 'Embarque';

  @override
  String get studioMinutesShort => 'min';

  @override
  String get studioTaxiNearestFree => 'Taxi libre más cercano';

  @override
  String studioTaxisAroundLive(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count taxis cerca de ti, en vivo',
      one: '$count taxi cerca de ti, en vivo',
    );
    return '$_temp0';
  }

  @override
  String studioTaxisFreeAround(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'taxis libres cerca de ti.',
      one: 'taxi libre cerca de ti.',
    );
    return '$_temp0';
  }

  @override
  String get studioRideOnTheWayShort => 'En camino';

  @override
  String studioTripVia(String via) {
    return 'vía $via';
  }

  @override
  String get learningResumeLesson => 'Retomar lección';

  @override
  String learningPercentOfCourse(int percent) {
    return '$percent % del curso';
  }

  @override
  String get liveLookMinAway => 'min para llegar';

  @override
  String get liveLookLive => 'En directo';

  @override
  String liveLookStep(int step) {
    return 'paso $step de 4';
  }

  @override
  String liveLookOnItsWayFrom(String place) {
    return '$place está en camino';
  }

  @override
  String liveLookItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count artículos',
      one: '$count artículo',
    );
    return '$_temp0';
  }

  @override
  String liveLookHeading(String name, String place) {
    return '$name va hacia $place';
  }

  @override
  String get liveStatePlaced => 'Hecho';

  @override
  String get liveStateCooking => 'En preparación';

  @override
  String get liveStatePacking => 'Empacando';

  @override
  String get liveStateReady => 'Listo';

  @override
  String get liveStateOnItsWay => 'En camino';

  @override
  String get liveStatePickedUp => 'Recogido';

  @override
  String get liveStateDelivered => 'Entregado';

  @override
  String get liveStageCooking => 'Cocinando';

  @override
  String get liveStagePacking => 'Empacando';

  @override
  String get liveStageFinding => 'Buscando';

  @override
  String get liveStageComing => 'En camino';

  @override
  String get liveStageHere => 'Aquí';

  @override
  String get liveStageOnBoard => 'A bordo';

  @override
  String courseLookStars(String rating) {
    return '$rating de 5 estrellas';
  }

  @override
  String get courseLookResources => 'Recursos';

  @override
  String get courseLookUpNext => 'A continuación';

  @override
  String get courseLookYouAreHere => 'Estás aquí';

  @override
  String get courseLookCompleted => 'Cursos completados';

  @override
  String get courseLookCourseProgress => 'Tu progreso';

  @override
  String get courseLookAllReviews => 'Todas las reseñas';

  @override
  String get courseLookQuestions => 'Preguntas y respuestas';

  @override
  String saleOff(int percent) {
    return '$percent % de descuento';
  }

  @override
  String saleEndsIn(String time) {
    return 'Termina en $time';
  }

  @override
  String saleLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Solo quedan $count',
      one: 'Solo queda $count',
    );
    return '$_temp0';
  }

  @override
  String get saleSoldOut => 'Agotado';

  @override
  String get flashSaleTitle => 'Oferta relámpago';

  @override
  String get flashEndsIn => 'Termina en';

  @override
  String couponOff(String amount) {
    return '$amount de descuento';
  }

  @override
  String couponMinOrder(String amount) {
    return 'En pedidos desde $amount';
  }

  @override
  String get deliveryWhen => '¿Cuándo debe llegar?';

  @override
  String get deliveryToday => 'Hoy';

  @override
  String get deliveryTomorrow => 'Mañana';

  @override
  String get deliveryPickDate => 'Elegir una fecha';

  @override
  String deliveryOrderBy(String time) {
    return 'Pide antes de las $time para recibirlo hoy';
  }

  @override
  String get deliveryTodayClosed => 'Los pedidos para hoy están cerrados.';

  @override
  String get deliveryTimeTitle => 'Hora de entrega';

  @override
  String get deliverySlotFull => 'Completa';

  @override
  String get deliveryChooseTime => 'Elige una hora de entrega para continuar.';

  @override
  String get deliveryNoTimes =>
      'No quedan horarios de entrega ese día. Elige otro.';

  @override
  String get giftFromTitle => 'De';

  @override
  String get giftToTitle => 'Para';

  @override
  String get giftYourName => 'Tu nombre';

  @override
  String get giftYourPhone => 'Tu teléfono';

  @override
  String get giftYourEmail => 'Tu correo';

  @override
  String get giftRecipientName => 'Nombre del destinatario';

  @override
  String get giftRecipientPhone => 'Teléfono del destinatario';

  @override
  String get giftAddress => 'Dirección de entrega';

  @override
  String get giftCountry => 'País';

  @override
  String get giftCardTitle => 'Tu mensaje';

  @override
  String get giftCardHint => 'Escribe el tuyo o toca un mensaje ya preparado.';

  @override
  String get giftOccasion => 'Ocasión';

  @override
  String get giftAnonymous => 'Enviar de forma anónima';

  @override
  String get giftAnonymousHint => 'La tarjeta no mostrará tu nombre.';

  @override
  String get giftSendToSomeone => 'Enviarlo a otra persona';

  @override
  String get giftNeedSender =>
      'Añade tu nombre, teléfono y correo para continuar.';

  @override
  String get giftNeedRecipient =>
      'Añade el nombre, el teléfono y la dirección del destinatario para continuar.';

  @override
  String orderDeliveryOn(String date) {
    return 'Entrega: $date';
  }

  @override
  String orderRecipient(String name) {
    return 'Para $name';
  }

  @override
  String get giftUseLocation => 'Usar mi ubicación para la entrega';

  @override
  String get giftLocationFailed =>
      'No pudimos encontrar tu ubicación. Inténtalo de nuevo.';

  @override
  String get addonsTitle => 'Añade un detalle más';

  @override
  String get addonsHint => 'Va con tu regalo';

  @override
  String addonWith(String name) {
    return 'Con $name';
  }

  @override
  String addonAdd(String name) {
    return 'Añadir $name';
  }

  @override
  String salePercentBadge(int percent) {
    return '−$percent%';
  }

  @override
  String get deliveryPlaceTitle => 'A dónde va';

  @override
  String get deliveryPinChoose => 'Marca el lugar de entrega en el mapa';

  @override
  String get deliveryPinNoMapTitle => 'Esta tienda aún no tiene mapa';

  @override
  String get deliveryPinNoMapMessage =>
      'El lugar de entrega será donde está tu teléfono ahora. Úsalo solo si estás donde debe llegar el pedido, o pide a la tienda que lo entregue en tu dirección.';

  @override
  String get deliveryPinUseHere => 'Usar donde estoy';

  @override
  String get deliveryPinSet => 'Marcado en el mapa';

  @override
  String get deliveryPinChange => 'Cambiar';

  @override
  String get deliveryNeedPlace => 'Elige a dónde va.';

  @override
  String get deliveryNeedPin => 'Marca en el mapa a dónde va.';

  @override
  String get inAppPaidTitle => 'Pedido realizado';

  @override
  String get inAppPaidBody =>
      'Recibimos tu pago y tu pedido ya está en la tienda. Lo encontrarás en tus pedidos.';

  @override
  String get inAppConfirmingTitle => 'Pago recibido';

  @override
  String get inAppConfirmingBody =>
      'Recibimos tu pago. La tienda confirmará tu pedido en breve.';

  @override
  String get inAppNotPaidTitle => 'Pago no completado';

  @override
  String get inAppNotPaidBody =>
      'No se cobró nada. Tu carrito se conserva para que puedas intentarlo de nuevo.';

  @override
  String get inAppViewOrders => 'Ver mis pedidos';

  @override
  String get inAppBackToCart => 'Volver al carrito';

  @override
  String get inAppPayTitle => 'Pago';

  @override
  String get orderStagePreparing => 'Tu pedido se está preparando';

  @override
  String get orderStageShipped => 'En camino';

  @override
  String get orderStagePostponed => 'Entrega aplazada';

  @override
  String get orderStageFailed => 'No pudimos entregarlo';

  @override
  String get orderStageReturned => 'De vuelta en la tienda';

  @override
  String get orderStageDelivered => 'Entregado';

  @override
  String orderStageNewDay(String day) {
    return 'Nuevo día de entrega: $day';
  }

  @override
  String orderStageTryAgain(String day) {
    return 'Lo intentaremos de nuevo el $day';
  }

  @override
  String orderStageCourier(String name) {
    return 'Repartidor: $name';
  }

  @override
  String get orderStageCallCourier => 'Llamar al repartidor';

  @override
  String get orderStageFollow => 'Seguir la entrega';

  @override
  String ratingReplyFrom(String business) {
    return 'Respuesta de $business';
  }

  @override
  String get currencyLabel => 'Moneda';

  @override
  String currencyFromRegion(String currency) {
    return '$currency · la de tu región';
  }

  @override
  String get currencyPickerHint =>
      'Los precios también se muestran en esta moneda, al cambio del día. Pagas en la moneda de la tienda salvo que el pago indique otra cosa.';

  @override
  String get currencySearch => 'Buscar monedas';

  @override
  String get currencyShop => 'Moneda de la tienda';

  @override
  String get currencyYourRegion => 'Tu región';

  @override
  String get currencyAll => 'Todas las monedas';

  @override
  String get currencyNoMatch => 'Ninguna moneda coincide.';

  @override
  String get currencyUseRegion => 'Usar la moneda de mi región';

  @override
  String approxPrice(String amount) {
    return '≈ $amount';
  }

  @override
  String youPayApprox(String converted, String total) {
    return '≈ $converted · pagas $total';
  }

  @override
  String youPayIn(String total) {
    return 'Pagas $total';
  }

  @override
  String youPayShopCurrency(String total, String currency) {
    return 'Pagas $total: el pago con tarjeta de la tienda no admite $currency.';
  }

  @override
  String orderInYourCurrency(String total) {
    return '≈ $total en tu moneda';
  }

  @override
  String orderPaidIn(String total) {
    return 'Pagado: $total';
  }

  @override
  String get orderDeliveryTitle => 'A domicilio';

  @override
  String orderDeliverySlot(String slot) {
    return '$slot, hora de la tienda';
  }

  @override
  String get orderRecipientTitle => 'Destinatario';

  @override
  String get orderAddressTitle => 'Dirección';

  @override
  String get orderGiftTitle => 'Tarjeta regalo';

  @override
  String orderGiftFrom(String name) {
    return 'De parte de $name';
  }

  @override
  String get orderGiftAnonymous => 'Enviado de forma anónima';

  @override
  String get orderSummaryTitle => 'Resumen del pago';

  @override
  String orderCouponLine(String code) {
    return 'Cupón $code';
  }

  @override
  String get orderDiscountLine => 'Descuento';

  @override
  String orderPointsLine(int points) {
    return 'Puntos ($points)';
  }

  @override
  String orderShippingTo(String zone) {
    return 'Entrega en $zone';
  }

  @override
  String get orderSlotFee => 'Cargo por horario de entrega';

  @override
  String orderTaxIncluded(String tax) {
    return 'Incluye $tax';
  }

  @override
  String get bouquetTitle => 'Arma tu ramo';

  @override
  String get bouquetStepFlowers => 'Flores';

  @override
  String get bouquetStepWrap => 'Envoltura';

  @override
  String get bouquetStepCard => 'Tarjeta';

  @override
  String get bouquetStepSummary => 'Tu ramo';

  @override
  String bouquetStepOf(int step, int count) {
    return 'Paso $step de $count';
  }

  @override
  String get bouquetFlowersLine => 'Elige las flores por tallo.';

  @override
  String get bouquetWrapLine => 'Elige cómo envolverlo.';

  @override
  String get bouquetCardLine => 'Elige la tarjeta y escribe tu mensaje.';

  @override
  String get bouquetMessageOnlyLine => 'Escribe las palabras para la tarjeta.';

  @override
  String bouquetStems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count tallos',
      one: '$count tallo',
    );
    return '$_temp0';
  }

  @override
  String bouquetStemsRange(int min, int max) {
    return 'De $min a $max tallos';
  }

  @override
  String bouquetNeedStems(int min) {
    return 'Elige al menos $min tallos.';
  }

  @override
  String bouquetMaxStems(int max) {
    return 'Un ramo tiene como máximo $max tallos.';
  }

  @override
  String get bouquetNoWrap => 'Sin envoltura';

  @override
  String get bouquetNoWrapLine => 'Los tallos atados a mano.';

  @override
  String get bouquetChooseWrap => 'Elige una envoltura para continuar.';

  @override
  String get bouquetNoCard => 'Sin tarjeta';

  @override
  String get bouquetChooseCard => 'Elige una tarjeta para continuar.';

  @override
  String get bouquetWriteMessage => 'Escribe tu mensaje para continuar.';

  @override
  String get bouquetSkipCard => 'Saltar la tarjeta';

  @override
  String get bouquetTotal => 'Total del ramo';

  @override
  String get bouquetTotalNote => 'La tienda confirma el total en tu carrito.';

  @override
  String get bouquetSendFlowers => 'Enviar flores';

  @override
  String bouquetChange(String part) {
    return 'Cambiar $part';
  }

  @override
  String get bouquetUnavailable => 'Arma tu ramo no está disponible ahora.';

  @override
  String get bouquetShopInstead => 'Ir a la tienda';

  @override
  String get bouquetInCart => 'Tu ramo está en el carrito.';

  @override
  String get bouquetHeader => 'Tu ramo';

  @override
  String bouquetWrapPart(String name) {
    return 'Envoltura: $name';
  }

  @override
  String bouquetCardPart(String name) {
    return 'Tarjeta: $name';
  }

  @override
  String bouquetMessage(String message) {
    return '“$message”';
  }

  @override
  String get bouquetRemove => 'Quitar el ramo';

  @override
  String get paySheetWaitingTitle =>
      'Termina de pagar en la ventana que se abrió';

  @override
  String get paySheetWaitingBody =>
      'Paga allí con tarjeta, Apple Pay o Google Pay. Volverás aquí al terminar.';

  @override
  String get paySheetChecking => 'Comprobando tu pago…';

  @override
  String get paySheetPendingTitle => 'Tu pago aún no está confirmado';

  @override
  String get paySheetPendingBody =>
      'Si pagaste, se confirmará en unos minutos y tu pedido aparecerá en tus pedidos. Revisa de nuevo antes de pagar otra vez.';

  @override
  String get paySheetNotPaidTitle => 'Sin pagar';

  @override
  String get paySheetNotPaidBody =>
      'No se cobró nada por este pedido. Puedes pagar ahora o cerrar y volver más tarde.';

  @override
  String get paySheetFailedBody =>
      'El pago no se completó. Puedes intentarlo de nuevo.';

  @override
  String get paySheetClosedTitle => 'Este pedido está cerrado';

  @override
  String get paySheetClosedBody =>
      'Aquí no queda nada por pagar. Vuelve y finaliza la compra otra vez si aún lo quieres.';

  @override
  String get paySheetCheckFailedTitle => 'No pudimos comprobar tu pago';

  @override
  String get paySheetCheckFailedBody =>
      'Revisa tu conexión e inténtalo de nuevo. Si pagaste, tu pedido está a salvo.';

  @override
  String get paySheetCheckAgain => 'Comprobar pago';

  @override
  String get paySheetOpenAgain => 'Abrir la página de pago';

  @override
  String get sizeGuide => 'Guía de tallas';

  @override
  String sizeChartIn(String unit) {
    return 'Tabla de tallas ($unit)';
  }

  @override
  String get completeTheLook => 'Completa el look';

  @override
  String exchangeWithin(int days) {
    String _temp0 = intl.Intl.pluralLogic(
      days,
      locale: localeName,
      other: 'Cambios o devoluciones en $days días',
      one: 'Cambios o devoluciones en $days día',
    );
    return '$_temp0';
  }

  @override
  String optionSoldOut(String option) {
    return '$option, agotado';
  }

  @override
  String categoryAllOf(String name) {
    return 'Todo $name';
  }

  @override
  String categoryMenuRow(String name, String count) {
    return '$name, $count';
  }

  @override
  String get specsTitle => 'Especificaciones';

  @override
  String get specsAll => 'Todas las especificaciones';

  @override
  String get specsFewer => 'Menos especificaciones';

  @override
  String get compareAdd => 'Comparar';

  @override
  String get compareAdded => 'Comparando';

  @override
  String compareOpen(int count) {
    return 'Comparar ($count)';
  }

  @override
  String get compareTitle => 'Comparativa';

  @override
  String get compareFull => 'Puedes comparar hasta 3 productos';

  @override
  String get compareRemove => 'Quitar de la comparativa';

  @override
  String get compareEmpty =>
      'Añade dos o tres productos para compararlos lado a lado.';

  @override
  String get compareSpec => 'Especificación';

  @override
  String get accessoriesTitle => 'Combina bien';

  @override
  String accessoriesAdd(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Añadir $count artículos al carrito',
      one: 'Añadir $count artículo al carrito',
    );
    return '$_temp0';
  }

  @override
  String get installmentsSoon => 'Pago en cuotas muy pronto';

  @override
  String get tradeInTitle => '¿Cuánto vale tu equipo usado?';

  @override
  String get tradeInLine =>
      'Elige tu equipo y su estado para ver su valor en segundos.';

  @override
  String tradeInUpTo(String amount) {
    return 'Hasta $amount';
  }

  @override
  String get tradeInCheck => 'Ver su valor';

  @override
  String get tradeInModel => 'Tu equipo';

  @override
  String get tradeInStorage => 'Almacenamiento';

  @override
  String get tradeInCondition => 'Estado';

  @override
  String get tradeInGradeLikeNew => 'Como nuevo';

  @override
  String get tradeInGradeGood => 'Bueno';

  @override
  String get tradeInGradeFair => 'Regular';

  @override
  String get tradeInGradeBroken => 'Pantalla rota';

  @override
  String get tradeInEstimate => 'Valor estimado';

  @override
  String get tradeInStart => 'Empezar el canje';

  @override
  String get tradeInFinal =>
      'El valor final se fija cuando la tienda revise el equipo.';

  @override
  String get tradeInContact => '¿Cómo puede contactarte la tienda?';

  @override
  String get tradeInName => 'Tu nombre';

  @override
  String get tradeInPhone => 'Número de teléfono';

  @override
  String get tradeInNote => 'Algo que añadir (opcional)';

  @override
  String get tradeInSend => 'Enviar solicitud';

  @override
  String get tradeInSent => 'Recibimos tu solicitud';

  @override
  String tradeInSentLine(String model, String estimate) {
    return 'La tienda te llamará sobre tu $model ($estimate).';
  }

  @override
  String get pcBuilderTitle => 'Arma tu PC';

  @override
  String get pcBuilderLine =>
      'Elige cada pieza; comprobamos que sean compatibles.';

  @override
  String get pcBuilderStart => 'Empezar a armar';

  @override
  String pcBuilderStep(int step, int count) {
    return 'Paso $step de $count';
  }

  @override
  String get pcBuilderSkip => 'Saltar esta pieza';

  @override
  String get pcBuilderNext => 'Siguiente pieza';

  @override
  String get pcBuilderReview => 'Revisar el armado';

  @override
  String get pcBuilderTotal => 'Total del armado';

  @override
  String pcBuilderWatts(int watts) {
    return 'Necesita $watts W';
  }

  @override
  String get pcBuilderAddAll => 'Añadir el armado al carrito';

  @override
  String get pcBuilderAdded => 'El armado está en tu carrito';

  @override
  String get pcBuilderFits => 'Todas las piezas son compatibles';

  @override
  String get pcBuilderEmpty => 'Aún no hay piezas aquí';

  @override
  String get pcBuilderOptional => 'Opcional';

  @override
  String get pcPartCpu => 'Procesador';

  @override
  String get pcPartBoard => 'Placa base';

  @override
  String get pcPartRam => 'Memoria';

  @override
  String get pcPartGpu => 'Tarjeta gráfica';

  @override
  String get pcPartStorage => 'Almacenamiento';

  @override
  String get pcPartCooler => 'Disipador';

  @override
  String get pcPartPsu => 'Fuente de alimentación';

  @override
  String get pcPartCase => 'Gabinete';

  @override
  String pcIssueSocket(String part) {
    return 'No encaja en el zócalo: $part';
  }

  @override
  String pcIssueMemory(String part) {
    return 'No es el tipo de memoria que admite: $part';
  }

  @override
  String pcIssuePower(int watts) {
    return 'Potencia insuficiente para este armado ($watts W)';
  }

  @override
  String pcIssueSize(String part) {
    return 'Demasiado pequeño para: $part';
  }

  @override
  String get specFilterEmpty => 'Aún no hay nada que coincida';

  @override
  String get appointmentStatusApproved => 'Aprobado';

  @override
  String get appointmentStatusPending => 'Pendiente';

  @override
  String get appointmentStatusCancelled => 'Cancelada';

  @override
  String get appointmentStatusRejected => 'Rechazado';

  @override
  String get appointmentStatusNoShow => 'No se presentó';

  @override
  String get appointmentStatusCompleted => 'Completados';

  @override
  String get propertyTypeApartment => 'Apartamento';

  @override
  String get propertyTypeVilla => 'Villa';

  @override
  String get propertyTypeHouse => 'Casa';

  @override
  String get propertyTypeTownhouse => 'Casa adosada';

  @override
  String get propertyTypeDuplex => 'Dúplex';

  @override
  String get propertyTypePenthouse => 'Ático';

  @override
  String get propertyTypeStudio => 'Estudio';

  @override
  String get propertyTypeChalet => 'Chalet';

  @override
  String get propertyTypeLand => 'Terreno';

  @override
  String get propertyTypeOffice => 'Oficina';

  @override
  String get propertyTypeShop => 'Local comercial';

  @override
  String get propertyTypeWarehouse => 'Almacén';

  @override
  String get propertyTypeBuilding => 'Edificio';

  @override
  String get travelPower => 'Toma de corriente';

  @override
  String get travelEntertainment => 'Entretenimiento';

  @override
  String get travelLounge => 'Salón';

  @override
  String get travelSeatsNotLoaded => 'No se cargaron los asientos.';

  @override
  String get travelSeatsCantChange =>
      'Los asientos de este vuelo no se pueden cambiar en la app.';

  @override
  String get servicesNoneInCategory => 'Aún no hay servicios en esta categoría';

  @override
  String get servicesNoneInCategoryText =>
      'Elige otra categoría o mira todos los servicios.';

  @override
  String get servicesSeeAll => 'Ver todos los servicios';

  @override
  String get travelNoPaymentYet =>
      'Esto aún no se puede pagar en la app. Elige una estancia que se pague en el hotel o contáctanos.';

  @override
  String get productDetailsTitle => 'Detalles';

  @override
  String get productInfoIngredients => 'Ingredientes';

  @override
  String get productInfoHowToUse => 'Modo de uso';

  @override
  String get productInfoSafety => 'Seguridad';

  @override
  String get productInfoMaterials => 'Materiales';

  @override
  String get productInfoCare => 'Cuidado';

  @override
  String get productInfoInTheBox => 'Contenido de la caja';

  @override
  String get productBadgeGenuine => 'Producto original';

  @override
  String get productBadgeSafetyTested => 'Seguridad comprobada';

  @override
  String get productBadgeOrganic => 'Orgánico';

  @override
  String get productBadgeHandmade => 'Hecho a mano';

  @override
  String get productBadgeCrueltyFree => 'No testado en animales';

  @override
  String get productBadgeGiftWrap => 'Envoltura de regalo disponible';

  @override
  String productExpiry(String date) {
    return 'Consumir preferentemente antes del $date';
  }

  @override
  String productAgeMonths(int from, int to) {
    return 'De $from a $to meses';
  }

  @override
  String productAgeYears(int from, int to) {
    String _temp0 = intl.Intl.pluralLogic(
      to,
      locale: localeName,
      other: 'De $from a $to años',
      one: 'De $from a $to año',
    );
    return '$_temp0';
  }

  @override
  String productAgeMixed(int from, int to) {
    String _temp0 = intl.Intl.pluralLogic(
      to,
      locale: localeName,
      other: 'De $from meses a $to años',
      one: 'De $from meses a $to año',
    );
    return '$_temp0';
  }

  @override
  String productAgePlusMonths(int from) {
    String _temp0 = intl.Intl.pluralLogic(
      from,
      locale: localeName,
      other: 'Desde $from meses',
      one: 'Desde $from mes',
    );
    return '$_temp0';
  }

  @override
  String productAgePlusYears(int from) {
    String _temp0 = intl.Intl.pluralLogic(
      from,
      locale: localeName,
      other: 'Desde $from años',
      one: 'Desde $from año',
    );
    return '$_temp0';
  }

  @override
  String quizStep(int n, int total) {
    return 'Pregunta $n de $total';
  }

  @override
  String get quizAgain => 'Empezar de nuevo';

  @override
  String get quizResultTitle => 'Tu resultado';

  @override
  String sizeFinderFits(String size) {
    return 'La talla que te queda: $size';
  }

  @override
  String swatchChosen(String name) {
    return '$name, elegido';
  }

  @override
  String get productDimensions => 'Dimensiones';

  @override
  String get productMadeToOrder => 'Hecho por encargo';

  @override
  String get deliverySlotsKept =>
      'Guardaremos este día y esta hora para cuando finalices la compra.';

  @override
  String get deliverySlotsAssembly => 'El equipo lo arma ese día.';

  @override
  String get deliverySlotsNone =>
      'Ahora mismo no hay días de entrega abiertos.';

  @override
  String get saveToWishlist => 'Guardar en favoritos';

  @override
  String get wishlistOnPhone =>
      'Tus favoritos se guardan en este teléfono. Inicia sesión para tenerlos en todos tus teléfonos.';

  @override
  String get wishlistFailed =>
      'No se pudieron cambiar tus favoritos. Inténtalo de nuevo.';

  @override
  String get reviewAddPhotos => 'Añadir fotos';

  @override
  String reviewPhotosCount(int count, int max) {
    return '$count de $max fotos';
  }

  @override
  String get reviewPhotoRemove => 'Quitar esta foto';

  @override
  String reviewPhotoTooBig(String size) {
    return 'Esta foto es demasiado grande. Elige una de hasta $size.';
  }

  @override
  String get reviewPhotoType => 'Elige una foto (JPEG, PNG o WebP).';

  @override
  String get reviewOnlyBuyers =>
      'Pueden opinar los clientes que compraron este producto.';

  @override
  String reviewsSeeAll(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Ver las $count reseñas',
      one: 'Ver $count reseña',
    );
    return '$_temp0';
  }

  @override
  String get reviewPhotosTitle => 'Fotos de clientes';

  @override
  String reviewPhotoOf(int n) {
    return 'Foto de cliente $n';
  }

  @override
  String get notifyMeBack => 'Avisarme cuando vuelva';

  @override
  String get notifyMeWaiting => 'Te avisaremos cuando vuelva';

  @override
  String get notifyMeStop => 'No avisarme';

  @override
  String get notifyMeSaved =>
      'Listo. Recibirás una notificación cuando vuelva a haber.';

  @override
  String get notifyMeSignIn =>
      'Inicia sesión para que te avisemos cuando vuelva.';

  @override
  String get filterPrice => 'Precio';

  @override
  String get filterBrand => 'Marca';

  @override
  String filterPriceRange(String min, String max) {
    return 'De $min a $max';
  }

  @override
  String get filterOpen => 'Filtrar productos';

  @override
  String get productBuyNow => 'Comprar ya';

  @override
  String productPriceFrom(String price) {
    return 'Desde $price';
  }

  @override
  String get productDeliveryReturns => 'Envíos y devoluciones';

  @override
  String get communityTabFeed => 'Comunidad';

  @override
  String get communityTabQuestions => 'Preguntas';

  @override
  String get communityTabGroups => 'Grupos';

  @override
  String get communityTabMessages => 'Mensajes';

  @override
  String get communityTabProfile => 'Perfil';

  @override
  String get communityFeedEmpty => 'Aún no hay publicaciones';

  @override
  String get communityQuestionsEmpty => 'Aún no hay preguntas';

  @override
  String get communityGroupsEmpty => 'Aún no hay grupos';

  @override
  String get communityMessagesEmpty => 'Aún no hay mensajes';

  @override
  String get communityPrivate => 'Privado';

  @override
  String get communityJoin => 'Unirme';

  @override
  String get communityJoined => 'Miembro';

  @override
  String get communityAccepted => 'Respuesta aceptada';

  @override
  String get communityUnread => 'Sin leer';

  @override
  String get communityAnswerHint => 'Escribir una respuesta';

  @override
  String get communityMessageHint => 'Escribe un mensaje';

  @override
  String get communitySend => 'Enviar';

  @override
  String get communitySignInTitle => 'Inicia sesión para participar';

  @override
  String get communitySignInMessage =>
      'Tu perfil y tus mensajes estarán aquí cuando inicies sesión.';

  @override
  String get communityAccount => 'Cuenta y configuración';

  @override
  String get noNotificationsMessageCommunity =>
      'Aquí aparecerán las respuestas, los mensajes y las noticias de la comunidad.';

  @override
  String communityAnswers(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count respuestas',
      one: '$count respuesta',
      zero: 'Sin respuestas',
    );
    return '$_temp0';
  }

  @override
  String communityComments(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count comentarios',
      one: '$count comentario',
      zero: 'Sin comentarios',
    );
    return '$_temp0';
  }

  @override
  String communityMembers(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count miembros',
      one: '$count miembro',
    );
    return '$_temp0';
  }

  @override
  String learningNextShort(String title) {
    return 'Siguiente · $title';
  }

  @override
  String learningDoneOf(int done, int total) {
    return '$done de $total hechos';
  }

  @override
  String get learningResumeShort => 'Reanudar';

  @override
  String mastheadMorning(String name) {
    return 'Buenos días, $name';
  }

  @override
  String mastheadAfternoon(String name) {
    return 'Buenas tardes, $name';
  }

  @override
  String mastheadEvening(String name) {
    return 'Buenas noches, $name';
  }

  @override
  String get mastheadWelcome => 'Te damos la bienvenida';

  @override
  String get bandShow => 'Mostrar';

  @override
  String get bandHide => 'Ocultar';

  @override
  String get bandForgot => '¿Olvidaste tu contraseña?';

  @override
  String get bandCreate => 'Crear cuenta';

  @override
  String get sheetSearch => 'Buscar cursos';

  @override
  String get sheetMostChosen => 'La más elegida';

  @override
  String get ledgerCertificates => 'Certificados';

  @override
  String get ledgerInThisLesson => 'En esta lección';

  @override
  String get ledgerMarkDone => 'Marcar como hecho';

  @override
  String get notesNew => 'Nuevos';

  @override
  String get notesEarlier => 'Anteriores';

  @override
  String get settingsAuto => 'Automático';

  @override
  String get searchRecent => 'Recientes';

  @override
  String get searchTry => 'Prueba';

  @override
  String get searchClear => 'Borrar búsqueda';

  @override
  String get searchNothing => 'No se encontró nada';

  @override
  String get searchNothingLine =>
      'Prueba con otra palabra o con una materia de abajo.';

  @override
  String searchResults(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count cursos',
      one: '$count curso',
    );
    return '$_temp0';
  }

  @override
  String get signInAsReviewer => 'Acceso para revisores';

  @override
  String get showroomTabCars => 'Autos';

  @override
  String get showroomTabRent => 'Alquilar un auto';

  @override
  String get showroomTabBookings => 'Reservas';

  @override
  String get showroomRentTitle => 'Autos en alquiler';

  @override
  String get showroomSellYourCar => 'Vende tu auto';

  @override
  String get showroomSearchHint => 'Buscar marca o modelo';

  @override
  String get showroomLoadingCars => 'Cargando autos';

  @override
  String get showroomNoCarsTitle => 'Ningún auto coincide';

  @override
  String get showroomNoCarsMessage =>
      'Prueba con menos filtros u otra búsqueda.';

  @override
  String get showroomMake => 'Marca';

  @override
  String get showroomModel => 'Modelo';

  @override
  String get showroomBody => 'Carrocería';

  @override
  String get showroomFuel => 'Combustible';

  @override
  String get showroomTransmission => 'Transmisión';

  @override
  String get showroomYear => 'Año';

  @override
  String get showroomDailyRange => 'Precio por día';

  @override
  String get showroomMileageUpTo => 'Kilometraje hasta';

  @override
  String get showroomKmUnit => 'km';

  @override
  String get showroomSortYear => 'Modelo más reciente';

  @override
  String get showroomSortMileage => 'Menor kilometraje';

  @override
  String get showroomBodySedan => 'Sedán';

  @override
  String get showroomBodySuv => 'SUV';

  @override
  String get showroomBodyHatchback => 'Hatchback';

  @override
  String get showroomBodyCoupe => 'Coupé';

  @override
  String get showroomBodyConvertible => 'Descapotable';

  @override
  String get showroomBodyPickup => 'Pickup';

  @override
  String get showroomBodyVan => 'Furgoneta';

  @override
  String get showroomBodyWagon => 'Familiar';

  @override
  String get showroomBodyMinivan => 'Monovolumen';

  @override
  String get showroomBodySports => 'Deportivo';

  @override
  String get showroomBodyClassic => 'Clásico';

  @override
  String get showroomFuelPetrol => 'Gasolina';

  @override
  String get showroomFuelDiesel => 'Diésel';

  @override
  String get showroomFuelHybrid => 'Híbrido';

  @override
  String get showroomFuelPluginHybrid => 'Híbrido enchufable';

  @override
  String get showroomFuelElectric => 'Eléctrico';

  @override
  String get showroomFuelLpg => 'GLP';

  @override
  String get showroomAutomatic => 'Automática';

  @override
  String get showroomManual => 'Manual';

  @override
  String get showroomDriveFwd => 'Tracción delantera';

  @override
  String get showroomDriveRwd => 'Tracción trasera';

  @override
  String get showroomDriveAwd => 'Tracción total';

  @override
  String get showroomForRent => 'En alquiler';

  @override
  String get showroomUsed => 'Usado';

  @override
  String get showroomNew => 'Nuevo';

  @override
  String get showroomReserved => 'Reservado';

  @override
  String get showroomSold => 'Vendido';

  @override
  String get showroomRented => 'Alquilado';

  @override
  String showroomKm(String number) {
    return '$number km';
  }

  @override
  String get showroomPriceOnRequest => 'Precio a consultar';

  @override
  String showroomPerDay(String price) {
    return '$price por día';
  }

  @override
  String showroomPerWeek(String price) {
    return '$price por semana';
  }

  @override
  String get showroomNegotiable => 'Negociable';

  @override
  String get showroomFeatured => 'Destacado';

  @override
  String get showroomSave => 'Guardar auto';

  @override
  String get showroomUnsave => 'Quitar de guardados';

  @override
  String get showroomLoadingCar => 'Cargando el auto';

  @override
  String showroomStockNumber(String reference) {
    return 'N.º de stock $reference';
  }

  @override
  String get showroomSpecs => 'Ficha técnica';

  @override
  String get showroomMileage => 'Kilometraje';

  @override
  String get showroomDrive => 'Tracción';

  @override
  String get showroomEngine => 'Motor';

  @override
  String get showroomPower => 'Potencia';

  @override
  String showroomHorsepower(int power) {
    return '$power CV';
  }

  @override
  String get showroomSeats => 'Asientos';

  @override
  String get showroomDoors => 'Puertas';

  @override
  String get showroomColour => 'Color';

  @override
  String get showroomWarranty => 'Garantía';

  @override
  String showroomMonths(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count meses',
      one: '$count mes',
    );
    return '$_temp0';
  }

  @override
  String get showroomFeatures => 'Equipamiento';

  @override
  String get showroomInspection => 'Inspección';

  @override
  String showroomScore(int score) {
    return '$score de 100';
  }

  @override
  String showroomInspectedOn(String date) {
    return 'Inspeccionado el $date';
  }

  @override
  String get showroomSimilar => 'Autos similares';

  @override
  String get showroomRentByCall =>
      'Llama al concesionario para alquilar este auto.';

  @override
  String get showroomRentThis => 'Alquilar este auto';

  @override
  String get showroomBookTestDrive => 'Reservar prueba de manejo';

  @override
  String get showroomAsk => 'Preguntar';

  @override
  String get showroomFinanceTitle => 'Cuotas mensuales';

  @override
  String showroomPerMonth(String price) {
    return '$price al mes';
  }

  @override
  String showroomFinanceLine(String down, String percent, String rate) {
    return '$down de entrada ($percent %), $rate % anual';
  }

  @override
  String get showroomFinanceNote =>
      'Es una estimación, no una oferta de financiación. El concesionario confirma las condiciones.';

  @override
  String get showroomVisit => 'Visita el concesionario';

  @override
  String showroomHours(String opens, String closes) {
    return 'Abierto de $opens a $closes';
  }

  @override
  String showroomClosedOn(String days) {
    return 'Cerrado: $days';
  }

  @override
  String get showroomAskTitle => 'Preguntar al concesionario';

  @override
  String get showroomKindQuestion => 'Pregunta';

  @override
  String get showroomKindQuote => 'Cotización';

  @override
  String get showroomKindCallBack => 'Que me llamen';

  @override
  String showroomInquiryTemplate(String car) {
    return 'Hola, me interesa el $car. ¿Sigue disponible?';
  }

  @override
  String get showroomWriteQuestion => 'Escribe tu pregunta.';

  @override
  String get showroomInquirySent =>
      'Enviado. El concesionario se pondrá en contacto contigo.';

  @override
  String get showroomYourPhone => 'Tu teléfono';

  @override
  String get showroomPhoneHelp => 'Para que el concesionario pueda llamarte.';

  @override
  String get showroomYourDetails => 'Tus datos';

  @override
  String get showroomNoteHint => 'Nota para el concesionario (opcional)';

  @override
  String get showroomRentOff => 'No se ofrece alquiler';

  @override
  String get showroomRentOffMessage =>
      'Este concesionario no alquila autos en la app.';

  @override
  String get showroomNotBookable => 'Ahora no se puede alquilar en la app';

  @override
  String get showroomNotBookableMessage =>
      'Llama al concesionario para preguntar por su alquiler.';

  @override
  String get showroomLoadingDays => 'Cargando días libres';

  @override
  String get showroomChooseDays => 'Elige tus días';

  @override
  String get showroomTapPickup =>
      'Toca el día de recogida y luego el de devolución.';

  @override
  String get showroomTapReturn => 'Ahora toca el día de devolución.';

  @override
  String get showroomClosedThatDay => 'El concesionario está cerrado ese día.';

  @override
  String get showroomDaysTaken =>
      'El auto está ocupado algunos de esos días. Elige otros.';

  @override
  String showroomDaysRule(int min, int max) {
    return 'Alquílalo de $min a $max días.';
  }

  @override
  String get showroomPickupDay => 'Recogida';

  @override
  String get showroomReturnDay => 'Devolución';

  @override
  String get showroomTaken => 'Ocupado';

  @override
  String get showroomClosed => 'Cerrado';

  @override
  String get showroomEarlierMonth => 'Mes anterior';

  @override
  String get showroomLaterMonth => 'Mes siguiente';

  @override
  String showroomDaysCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count días',
      one: '$count día',
    );
    return '$_temp0';
  }

  @override
  String get showroomPickupTime => 'Hora de recogida';

  @override
  String get showroomDeliveryTime => 'Hora de entrega';

  @override
  String get showroomNoTimesToday =>
      'Hoy no quedan horas de recogida. Elige otro día.';

  @override
  String get showroomExtras => 'Extras';

  @override
  String get showroomInsurance => 'Seguro';

  @override
  String get showroomDelivery => 'Tráiganme el auto';

  @override
  String get showroomFree => 'Gratis';

  @override
  String get showroomDeliveryAddress => 'Dirección a la que llevarlo';

  @override
  String get showroomWriteAddress =>
      'Escribe la dirección a la que llevar el auto.';

  @override
  String showroomRentAndPay(String amount) {
    return 'Alquilar y pagar $amount';
  }

  @override
  String get showroomRentNow => 'Alquilar ahora';

  @override
  String get showroomRentalBooked => 'Tu alquiler está reservado.';

  @override
  String get showroomPaidMessage => 'Gracias. Tu pago se realizó.';

  @override
  String get showroomNotPaidMessage =>
      'Aún sin pagar. Paga antes de que termine la reserva temporal para conservar el auto.';

  @override
  String get showroomPriceTitle => 'Precio';

  @override
  String get showroomRentLabel => 'Alquiler';

  @override
  String get showroomTotal => 'Total';

  @override
  String get showroomPayInApp => 'Pagado en la app';

  @override
  String get showroomDepositNow => 'Depósito pagado en la app';

  @override
  String get showroomAtPickup => 'Al recoger';

  @override
  String get showroomSecurityDeposit => 'Depósito de garantía';

  @override
  String showroomSecurityOnline(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other:
          'Se paga ahora en la app y se devuelve en $count días tras la entrega del auto.',
      one:
          'Se paga ahora en la app y se devuelve en $count día tras la entrega del auto.',
      zero: 'Se paga ahora en la app y se devuelve al entregar el auto.',
    );
    return '$_temp0';
  }

  @override
  String showroomSecurityAtShowroom(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other:
          'Se paga en el concesionario al recoger y se devuelve en $count días tras la entrega del auto.',
      one:
          'Se paga en el concesionario al recoger y se devuelve en $count día tras la entrega del auto.',
      zero: 'Se paga en el concesionario al recoger y se devuelve al entregar el auto.',
    );
    return '$_temp0';
  }

  @override
  String get showroomDueNow => 'A pagar ahora';

  @override
  String showroomCancelHours(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Cancelación gratis hasta $count horas antes de la recogida.',
      one: 'Cancelación gratis hasta $count hora antes de la recogida.',
    );
    return '$_temp0';
  }

  @override
  String get showroomRentalTerms => 'Condiciones de alquiler';

  @override
  String get showroomRentalTitle => 'Alquiler';

  @override
  String get showroomLoadingRental => 'Cargando el alquiler';

  @override
  String showroomReference(String reference) {
    return 'Reserva $reference';
  }

  @override
  String showroomPayBy(String time) {
    return 'Paga antes de las $time para conservar el auto.';
  }

  @override
  String showroomPayAmount(String amount) {
    return 'Pagar $amount';
  }

  @override
  String get showroomCancelRental => 'Cancelar alquiler';

  @override
  String get showroomCancelRentalTitle => '¿Cancelar este alquiler?';

  @override
  String get showroomCancelRentalMessage =>
      'El auto volverá a estar libre para otras personas.';

  @override
  String get showroomCancelPaidMessage =>
      'Cualquier reembolso sigue las condiciones de cancelación del concesionario.';

  @override
  String get showroomRentalCancelled => 'Alquiler cancelado.';

  @override
  String get showroomCancelledByYou => 'Cancelaste este alquiler.';

  @override
  String get showroomCancelledUnpaid => 'Cancelado porque no se pagó a tiempo.';

  @override
  String get showroomCancelledByShowroom =>
      'El concesionario canceló este alquiler.';

  @override
  String get showroomYourDays => 'Tus días';

  @override
  String get showroomBroughtOn => 'Te lo llevamos';

  @override
  String get showroomBroughtTo => 'Dirección';

  @override
  String showroomDayAt(String day, String time) {
    return '$day a las $time';
  }

  @override
  String get showroomIncluded => 'Incluido';

  @override
  String get showroomPayment => 'Pago';

  @override
  String get showroomState => 'Estado';

  @override
  String get showroomRefund => 'Reembolso';

  @override
  String get showroomWhereToPickUp => 'Dónde recogerlo';

  @override
  String get showroomBringLicence =>
      'Lleva tu licencia de conducir y tu documento de identidad al recoger el auto.';

  @override
  String get showroomAwaitingPayment => 'Esperando el pago';

  @override
  String get showroomConfirmed => 'Confirmada';

  @override
  String get showroomPickedUp => 'Recogido';

  @override
  String get showroomReturned => 'Devuelto';

  @override
  String get showroomCancelled => 'Cancelado';

  @override
  String get showroomUnpaid => 'Sin pagar';

  @override
  String get showroomDepositPaid => 'Depósito pagado';

  @override
  String get showroomPaid => 'De pago';

  @override
  String get showroomRefundDue => 'Reembolso en camino';

  @override
  String get showroomRefunded => 'Reembolsada';

  @override
  String get showroomSecurityDue => 'Por pagar';

  @override
  String get showroomSecurityHeld => 'En poder del concesionario';

  @override
  String get showroomSecurityReturnDue => 'En devolución';

  @override
  String get showroomSecurityReturned => 'Devuelto';

  @override
  String get showroomTestDrivesOff => 'No se ofrecen pruebas de manejo';

  @override
  String showroomTestDriveIntro(int minutes) {
    return 'Un recorrido de unos $minutes minutos con el equipo del concesionario. Elige día y hora, y el concesionario lo confirmará.';
  }

  @override
  String get showroomChooseDay => 'Día';

  @override
  String get showroomChooseTime => 'Elige un horario';

  @override
  String get showroomNoTimesThatDay =>
      'No hay horarios libres ese día. Elige otro.';

  @override
  String showroomBookAt(String day, String time) {
    return 'Reservar $day a las $time';
  }

  @override
  String get showroomTestDriveBooked =>
      'Prueba de manejo solicitada. El concesionario la confirmará.';

  @override
  String get showroomTestDrive => 'Prueba de manejo';

  @override
  String get showroomDetails => 'Detalles';

  @override
  String get showroomHowLong => 'Duración';

  @override
  String showroomMinutes(int minutes) {
    return '$minutes min';
  }

  @override
  String get showroomTheirReply => 'Respuesta del concesionario';

  @override
  String get showroomCancelTestDrive => 'Cancelar la prueba';

  @override
  String get showroomCancelTestDriveTitle => '¿Cancelar esta prueba de manejo?';

  @override
  String get showroomCancelTestDriveMessage => 'Se avisará al concesionario.';

  @override
  String get showroomTestDriveCancelled => 'Prueba de manejo cancelada.';

  @override
  String get showroomRentals => 'Alquileres';

  @override
  String get showroomTestDrives => 'Pruebas de manejo';

  @override
  String get showroomCarsOffered => 'Autos ofrecidos';

  @override
  String get showroomInquiries => 'Consultas';

  @override
  String get showroomSignInTitle => 'Inicia sesión para ver tus reservas';

  @override
  String get showroomSignInMessage =>
      'Aquí se guardan tus alquileres, pruebas de manejo, autos ofrecidos y consultas.';

  @override
  String get showroomNothingHere => 'Nada que mostrar aquí';

  @override
  String get showroomNoRentals => 'Aún no hay alquileres';

  @override
  String get showroomNoRentalsMessage =>
      'Aquí aparecen los autos que alquiles.';

  @override
  String get showroomSeeCarsForRent => 'Ver autos en alquiler';

  @override
  String showroomDayToDay(String from, String to) {
    return 'Del $from al $to';
  }

  @override
  String get showroomNoTestDrives => 'Aún no hay pruebas de manejo';

  @override
  String get showroomNoTestDrivesMessage =>
      'Reserva una desde la página de un auto.';

  @override
  String get showroomOfferAnother => 'Ofrecer otro auto';

  @override
  String get showroomNoCarsOffered => 'Aún no has ofrecido autos';

  @override
  String get showroomNoCarsOfferedMessage =>
      'Ofrece tu auto y el concesionario te hará una oferta.';

  @override
  String showroomOfferOf(String amount) {
    return 'Oferta: $amount';
  }

  @override
  String get showroomAskShowroom => 'Hacer una pregunta al concesionario';

  @override
  String get showroomNoInquiries => 'Aún no hay consultas';

  @override
  String get showroomNoInquiriesMessage =>
      'Aquí aparecen las preguntas que hagas al concesionario y sus respuestas.';

  @override
  String get showroomCarOffered => 'Auto ofrecido';

  @override
  String get showroomTheirOffer => 'Oferta del concesionario';

  @override
  String get showroomWhatYouSent => 'Lo que enviaste';

  @override
  String get showroomTrim => 'Versión';

  @override
  String get showroomAskingPrice => 'Precio que pides';

  @override
  String get showroomPhotos => 'Fotos';

  @override
  String get showroomInquiry => 'Consulta';

  @override
  String get showroomYouAsked => 'Preguntaste';

  @override
  String get showroomNoReplyYet =>
      'Aún no hay respuesta. El concesionario responderá pronto.';

  @override
  String get showroomRequested => 'Esperando al concesionario';

  @override
  String get showroomCompleted => 'Listo';

  @override
  String get showroomReceived => 'Recibido';

  @override
  String get showroomContacted => 'En contacto';

  @override
  String get showroomOfferMade => 'Oferta hecha';

  @override
  String get showroomBought => 'Comprado por el concesionario';

  @override
  String get showroomDeclined => 'Rechazado';

  @override
  String get showroomWaitingReply => 'Esperando respuesta';

  @override
  String get showroomAnswered => 'Respondida';

  @override
  String get showroomClosedInquiry => 'Cerrada';

  @override
  String get showroomSellOff => 'No se ofrece la venta de tu auto';

  @override
  String get showroomSellSignIn =>
      'Inicia sesión para ofrecer tu auto al concesionario.';

  @override
  String get showroomSellIntro =>
      'Cuéntanos sobre tu auto y añade fotos. El concesionario lo revisará y te hará una oferta.';

  @override
  String get showroomYourCar => 'Tu auto';

  @override
  String get showroomRequired => 'Obligatorio';

  @override
  String showroomYearRule(int year) {
    return 'Un año de 1950 a $year';
  }

  @override
  String get showroomMileageKm => 'Kilometraje (km)';

  @override
  String get showroomTrimOptional => 'Versión (opcional)';

  @override
  String get showroomColourOptional => 'Color (opcional)';

  @override
  String showroomPhotosCount(int count, int max) {
    return 'Fotos ($count de $max)';
  }

  @override
  String get showroomAddPhoto => 'Añadir una foto';

  @override
  String get showroomRemovePhoto => 'Quitar foto';

  @override
  String get showroomPhotoType =>
      'Elige una foto JPEG, PNG o WebP de hasta 8 MB.';

  @override
  String get showroomPriceAndContact => 'Precio y contacto';

  @override
  String showroomAskingOptional(String currency) {
    return 'Tu precio en $currency (opcional)';
  }

  @override
  String get showroomAskingHelp =>
      'Déjalo vacío para recibir la oferta del concesionario.';

  @override
  String get showroomNotesOptional => 'Algo más sobre el auto (opcional)';

  @override
  String showroomSendingPhotos(int index, int total) {
    return 'Enviando foto $index de $total';
  }

  @override
  String get showroomSendOffer => 'Enviar al concesionario';

  @override
  String get showroomOfferSent =>
      'Enviado. El concesionario te responderá con una oferta.';

  @override
  String get showroomSavedSignIn => 'Inicia sesión para guardar autos';

  @override
  String get showroomSavedSignInMessage =>
      'Los autos guardados se mantienen en todos tus dispositivos.';

  @override
  String get showroomNoSaved => 'Aún no hay autos guardados';

  @override
  String get showroomNoSavedMessage =>
      'Toca el corazón de un auto para guardarlo aquí.';

  @override
  String get showroomBrowseCars => 'Ver autos';

  @override
  String get noNotificationsMessageShowroom =>
      'Aquí aparecerán las novedades de tus alquileres, pruebas de manejo y ofertas.';

  @override
  String get showroomNotFound =>
      'No lo encontramos. Puede que se haya eliminado.';

  @override
  String get boutiquesTitle => 'Boutiques';

  @override
  String get boutiquesLoading => 'Cargando boutiques';

  @override
  String get boutiquesEmptyTitle => 'Aún no hay boutiques';

  @override
  String get boutiquesEmptyMessage =>
      'Aquí aparecerán las boutiques de la tienda.';

  @override
  String boutiqueProductCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count productos',
      one: '$count producto',
      zero: 'No hay productos',
    );
    return '$_temp0';
  }

  @override
  String boutiqueFrom(String name) {
    return 'De $name';
  }

  @override
  String boutiqueOpen(String name) {
    return 'Abrir $name';
  }

  @override
  String get boutiqueNoProductsTitle => 'Aún no hay productos aquí';

  @override
  String get boutiqueNoProductsMessage =>
      'Esta boutique aún no ha añadido productos. Vuelve pronto.';

  @override
  String boutiqueSubtotal(String name, String amount) {
    return '$name: $amount';
  }

  @override
  String offerBuyGetFree(int buy, int get) {
    return 'Compra $buy y llévate $get gratis';
  }

  @override
  String offerBuyGetPercent(int buy, int get, int percent) {
    return 'Compra $buy y llévate $get con $percent % de descuento';
  }

  @override
  String offerSaving(String offer, String amount) {
    return '$offer: ahorras $amount';
  }

  @override
  String get wheelTitle => 'Gira la ruleta';

  @override
  String get wheelBannerText =>
      'Gana un código de descuento para tu próximo pedido.';

  @override
  String get wheelBannerButton => 'Girar';

  @override
  String get wheelRuleOnce =>
      'Un solo giro. Cada premio es un código de descuento para un pedido.';

  @override
  String get wheelRuleDay =>
      'Un giro al día. Cada premio es un código de descuento para un pedido.';

  @override
  String get wheelRuleWeek =>
      'Un giro a la semana. Cada premio es un código de descuento para un pedido.';

  @override
  String get wheelSpin => 'Girar';

  @override
  String get wheelSignIn => 'Inicia sesión para girar';

  @override
  String wheelNextSpin(String when) {
    return 'Próximo giro: $when';
  }

  @override
  String get wheelNoMoreSpins => 'Ya usaste tu giro.';

  @override
  String wheelWon(String label) {
    return 'Ganaste: $label';
  }

  @override
  String get wheelNoPrizeTitle => 'Esta vez no hay premio';

  @override
  String get wheelNoPrizeMessage => 'Gracias por jugar.';

  @override
  String wheelPercentOff(int percent) {
    return '$percent % de descuento en tu pedido';
  }

  @override
  String wheelAmountOff(String amount) {
    return '$amount de descuento en tu pedido';
  }

  @override
  String wheelMinOrder(String amount) {
    return 'En pedidos desde $amount';
  }

  @override
  String get wheelYourCode => 'Tu código';

  @override
  String wheelCodeUntil(String date) {
    return 'Para un pedido, hasta el $date';
  }

  @override
  String get wheelCodeExpired => 'Este código ha caducado.';

  @override
  String get wheelCopy => 'Copiar';

  @override
  String get wheelCopied => 'Código copiado';

  @override
  String get wheelUseInCart => 'Usar en el carrito';

  @override
  String get wheelClosedTitle => 'La ruleta está descansando';

  @override
  String get wheelClosedMessage =>
      'Ahora no hay ruleta para girar. Vuelve pronto.';

  @override
  String get wheelLastPrize => 'Tu último premio';

  @override
  String wheelSemantics(String labels) {
    return 'Ruleta de premios: $labels';
  }

  @override
  String get groupBuyTitle => 'Compra en grupo';

  @override
  String groupPricePill(String price) {
    return 'Precio de grupo $price';
  }

  @override
  String groupUsualPrice(String price) {
    return 'Precio habitual $price';
  }

  @override
  String groupJoinedOf(int members, int size) {
    return '$members de $size unidos';
  }

  @override
  String groupPlacesLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Faltan $count más',
      one: 'Falta $count más',
    );
    return '$_temp0';
  }

  @override
  String groupEndsIn(String time) {
    return 'Termina en $time';
  }

  @override
  String groupStartHint(int size) {
    return 'Empieza el grupo. Cuando se unan $size personas, cada una tendrá este precio.';
  }

  @override
  String get groupHowItWorks =>
      'Unirse es gratis. Cuando el grupo se complete, recibirás un pedido a este precio para pagar en 24 horas. Si no se completa a tiempo, no se cobra nada.';

  @override
  String get groupJoin => 'Unirme al grupo';

  @override
  String get groupSignInToJoin => 'Inicia sesión para unirte';

  @override
  String groupYouAreIn(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Estás en el grupo con $count artículos',
      one: 'Estás en el grupo con $count artículo',
    );
    return '$_temp0';
  }

  @override
  String get groupLeave => 'Salir del grupo';

  @override
  String get groupJoinedMessage =>
      '¡Ya estás dentro! Te avisaremos cuando el grupo se complete.';

  @override
  String get groupLeftMessage => 'Saliste del grupo.';

  @override
  String get groupCompleteMessage =>
      '¡El grupo está completo! Paga tu pedido en 24 horas.';

  @override
  String get groupInvite => 'Invitar amigos';

  @override
  String get myGroups => 'Mis grupos';

  @override
  String get myGroupsEmptyTitle => 'Aún no hay grupos';

  @override
  String get myGroupsEmptyMessage =>
      'Únete a un grupo en un producto con precio de grupo y aparecerá aquí.';

  @override
  String get groupStatusOpen => 'Abierto';

  @override
  String get groupStatusComplete => 'Completo';

  @override
  String get groupStatusFailed => 'No se completó';

  @override
  String groupPay(String amount) {
    return 'Pagar $amount';
  }

  @override
  String groupPayBy(String when) {
    return 'Paga antes del $when';
  }

  @override
  String groupPaid(String number) {
    return 'Pagado · pedido $number';
  }

  @override
  String groupAwaitingPayment(String number) {
    return 'Pedido $number: esperando a que la tienda confirme tu pago.';
  }

  @override
  String get groupPayEnded => 'El plazo para pagar terminó.';

  @override
  String get groupOrderCancelled =>
      'No se pagó en 24 horas, así que el pedido se canceló.';

  @override
  String get groupSoldOut =>
      'Se agotó antes de crear tu pedido. No se te cobró.';

  @override
  String get groupUnavailable =>
      'Ya no está disponible, así que no se creó ningún pedido. No se te cobró.';

  @override
  String get groupFailedNote =>
      'No se unieron suficientes personas a tiempo. No se te cobró.';

  @override
  String get groupPaidMessage => 'Pagado. ¡Gracias!';

  @override
  String get groupNotPaidMessage =>
      'Aún sin pagar. Puedes pagar desde Mis grupos.';

  @override
  String groupProgressSemantics(int members, int size) {
    return 'Grupo: $members de $size unidos';
  }

  @override
  String get groupPlaceHint =>
      'Tu pedido aparecerá aquí cuando el grupo esté completo.';

  @override
  String get shopLiveTitle => 'Compras en directo';

  @override
  String get shopLiveNowBadge => 'En directo ahora';

  @override
  String get shopLiveBannerText =>
      'Mira y compra los productos mientras los mostramos.';

  @override
  String get shopLiveBannerWatch => 'Ver';

  @override
  String shopLiveBannerNext(String when) {
    return 'Próximo directo: $when';
  }

  @override
  String get shopLiveBannerDetails => 'Detalles';

  @override
  String get shopLiveStartsIn => 'Empieza en';

  @override
  String shopLiveStartsAt(String when) {
    return 'Empieza $when';
  }

  @override
  String get shopLiveStartingSoon => 'Empieza pronto';

  @override
  String get shopLiveUnitDays => 'días';

  @override
  String get shopLiveUnitHours => 'horas';

  @override
  String get shopLiveUnitMinutes => 'min';

  @override
  String get shopLiveUnitSeconds => 'seg';

  @override
  String get shopLiveRemindMe => 'Recordármelo';

  @override
  String get shopLiveRemindSignIn =>
      'Inicia sesión para recibir un recordatorio';

  @override
  String get shopLiveReminded => 'Te lo recordaremos';

  @override
  String get shopLiveRemindedHint =>
      'Recibirás una notificación cuando empiece.';

  @override
  String get shopLiveRemindOff => 'No recordarme';

  @override
  String get shopLiveNowShowing => 'En pantalla';

  @override
  String get shopLiveProducts => 'En este directo';

  @override
  String get shopLiveEndedTitle => 'Este directo ha terminado';

  @override
  String get shopLiveEndedMessage =>
      'Aún puedes comprar los productos que salieron.';

  @override
  String get shopLiveCancelledTitle => 'Este directo se canceló';

  @override
  String get shopLiveCancelledMessage =>
      'No se realizará. Aún puedes comprar sus productos.';

  @override
  String shopLiveOpenOn(String platform) {
    return 'Abrir en $platform';
  }

  @override
  String shopLiveVideoSemantics(String title) {
    return 'El video en directo: $title';
  }

  @override
  String get shopLiveMissingTitle => 'Este directo no está disponible';

  @override
  String get shopLiveMissingMessage =>
      'Puede que se haya eliminado. Echa un vistazo a la tienda.';

  @override
  String get roadTabNow => 'Ahora';

  @override
  String get roadTabJobs => 'Trabajos';

  @override
  String get roadTabDays => 'Mis días';

  @override
  String get roadHeadingTo => 'Vas a';

  @override
  String get roadPickUpFrom => 'Recoger en';

  @override
  String get roadCollectCash => 'Cobrar en efectivo';

  @override
  String get roadNothingToCollect => 'Nada que cobrar';

  @override
  String get roadNewJobs => 'Trabajos nuevos';

  @override
  String get roadCashToday => 'Efectivo de hoy';

  @override
  String get roadDeliveredToday => 'Entregados hoy';

  @override
  String get roadCashCollected => 'Efectivo cobrado';

  @override
  String get roadDeliveries => 'Entregas';

  @override
  String get roadDistance => 'Distancia';

  @override
  String get roadKm => 'km';

  @override
  String get roadGoOnDuty => 'Ponerme en servicio';

  @override
  String get roadOffTitle => 'Estás fuera de servicio';

  @override
  String get roadOffMessage =>
      'No se te ofrecen trabajos nuevos hasta que vuelvas a estar en servicio.';

  @override
  String get roadFreeTitle => 'Vía libre';

  @override
  String get roadFreeMessage =>
      'Ahora no tienes trabajos. Uno nuevo aparecerá aquí y recibirás una notificación.';

  @override
  String get roadMine => 'Contigo';

  @override
  String get roadAssignedByCompany =>
      'Tu empresa te asigna los trabajos. Aparecen aquí en cuanto lo hace.';

  @override
  String get roadNoneWaiting =>
      'Ahora no hay ningún trabajo esperando repartidor.';

  @override
  String get roadGoOnToSee =>
      'Ponte en servicio para ver los trabajos en espera.';

  @override
  String get roadTake => 'Aceptar el trabajo';

  @override
  String get roadSlidePickedUp => 'Desliza al recoger';

  @override
  String get roadSlideOnTheWay => 'Desliza al salir';

  @override
  String get roadSlideDelivered => 'Desliza al entregar';

  @override
  String get roadCall => 'Llamar';

  @override
  String get roadDetails => 'Detalles del trabajo';

  @override
  String get roadStages => 'Lo que ha pasado hasta ahora';

  @override
  String get roadDone => 'Trabajos terminados';

  @override
  String get roadNoneDone =>
      'Aquí aparecen tus trabajos terminados de los últimos 30 días.';

  @override
  String get roadPeriodToday => 'Hoy';

  @override
  String get roadPeriodWeek => '7 días';

  @override
  String get roadPeriodMonth => '30 días';

  @override
  String get roadCashNote =>
      'Lo que los clientes te pagaron en efectivo, para tu empresa. No es tu sueldo.';

  @override
  String get roadDeliveredTitle => 'Entregado';

  @override
  String roadDeliveredCash(String amount) {
    return 'Tienes $amount en efectivo de tu empresa de este trabajo.';
  }

  @override
  String get roadNext => 'Continuar';

  @override
  String roadContactCompany(String company) {
    return 'Contactar a $company';
  }

  @override
  String roadMoreJobs(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count trabajos más contigo',
      one: '$count trabajo más contigo',
    );
    return '$_temp0';
  }

  @override
  String roadSince(String time) {
    return 'Desde las $time';
  }

  @override
  String get roadMarkDelivered => '¿Marcar como entregado ahora?';

  @override
  String get roadMarkDeliveredMessage =>
      'Se avisará al cliente de que se entregó su paquete.';

  @override
  String get roadRecenter => 'Ver todo el recorrido';

  @override
  String get roadSignInTitle => 'En ruta con tus empresas';

  @override
  String get roadPay => 'Tu pago';

  @override
  String get roadEarned => 'Lo que ganaste';

  @override
  String get roadEarnedToday => 'Ganado hoy';

  @override
  String get roadPayNote =>
      'Tu pago se calcula según las tarifas de tu empresa, y tu empresa te lo paga. El efectivo es de tu empresa.';

  @override
  String giftSentenceName(String name) {
    return 'Flores para $name';
  }

  @override
  String giftSentenceOccasion(String words) {
    return 'para decir $words';
  }

  @override
  String giftSentenceCity(String city) {
    return 'en $city';
  }

  @override
  String giftSentenceWhen(String when) {
    return 'entrega $when';
  }

  @override
  String get giftSentenceNameHint => 'su nombre';

  @override
  String get giftSentenceOccasionHint => 'algo bonito';

  @override
  String get giftSentenceCityHint => 'su ciudad';

  @override
  String get giftSentenceWhenHint => 'el día que elijas';

  @override
  String get giftSentenceNameTitle => '¿Para quién son las flores?';

  @override
  String get giftSentenceOccasionTitle => '¿Qué te gustaría decir?';

  @override
  String get giftSentenceCityTitle => '¿A dónde van?';

  @override
  String get giftSentenceWhenTitle => '¿Cuándo deben llegar?';

  @override
  String get giftSentenceShow => 'Ver las flores';

  @override
  String get giftSentenceKept => 'Tus respuestas rellenan el pedido por ti.';

  @override
  String get giftPhraseLove => 'te quiero';

  @override
  String get giftPhraseBirthday => 'feliz cumpleaños';

  @override
  String get giftPhraseAnniversary => 'feliz aniversario';

  @override
  String get giftPhraseCongratulations => 'felicidades';

  @override
  String get giftPhraseBaby => 'bienvenido al mundo';

  @override
  String get giftPhraseGetWell => 'que te mejores';

  @override
  String get giftPhraseThanks => 'gracias';

  @override
  String get giftPhraseSorry => 'lo siento';

  @override
  String get giftPhraseSympathy => 'estoy contigo';

  @override
  String get giftPhraseEid => 'Eid Mubarak';

  @override
  String get giftPhraseMothers => 'feliz Día de la Madre';

  @override
  String giftCardWrites(String name) {
    return 'Una tarjeta para $name';
  }

  @override
  String get giftCardSomeone => 'alguien especial';

  @override
  String get giftCardUse => 'Usar esta tarjeta';

  @override
  String get giftCardAnother => 'Otra frase';

  @override
  String get giftCardKept => 'Guardada para tu pedido';

  @override
  String get showcaseTurnHint => 'Gira la flor: cada pétalo es un ramo';

  @override
  String get flowerRed => 'Rojo';

  @override
  String get flowerPink => 'Rosa';

  @override
  String get flowerOrange => 'Naranja';

  @override
  String get flowerYellow => 'Amarillo';

  @override
  String get flowerWhite => 'Blanco';

  @override
  String get flowerPurple => 'Morado';

  @override
  String get flowerBlue => 'Azul';

  @override
  String giftClock(int hours, int minutes) {
    return 'Pide en $hours h $minutes min y llega hoy';
  }

  @override
  String flowerStems(int count) {
    return '$count tallos';
  }

  @override
  String flowerEach(String price) {
    return '$price por tallo';
  }

  @override
  String get flowerShopTitle => 'Todos los ramos';

  @override
  String get flowerViewCards => 'Tarjetas';

  @override
  String get flowerViewIndex => 'Índice';

  @override
  String get realtyTabHome => 'Explorar';

  @override
  String get realtyTabMine => 'Mi casa';

  @override
  String get realtyProjects => 'Proyectos';

  @override
  String get realtyProperties => 'Propiedades';

  @override
  String realtyFrom(String price) {
    return 'Desde $price';
  }

  @override
  String get realtyAskPrice => 'Consultar precio';

  @override
  String get realtyForSale => 'En venta';

  @override
  String get realtyForRent => 'En alquiler';

  @override
  String get realtyReadyNow => 'Listo para vivir';

  @override
  String realtyHandover(String date) {
    return 'Entrega $date';
  }

  @override
  String realtyArea(String area) {
    return '$area m²';
  }

  @override
  String realtyAreaFeet(String area) {
    return '$area ft²';
  }

  @override
  String realtyFloor(String floor) {
    return 'Planta $floor';
  }

  @override
  String get realtyGround => 'Planta baja';

  @override
  String realtyUnit(String code) {
    return 'Vivienda $code';
  }

  @override
  String get realtyAvailable => 'Disponible';

  @override
  String get realtyReserved => 'Reservada';

  @override
  String get realtySold => 'Vendida';

  @override
  String get realtySeeProject => 'Explorar el proyecto';

  @override
  String get realtyPickFloor => 'Toca una planta para ver sus viviendas';

  @override
  String get realtyModels => 'Tipos de vivienda';

  @override
  String get realtyFeatures => 'Características';

  @override
  String get realtyAbout => 'Descripción';

  @override
  String get realtyLocation => 'Ubicación';

  @override
  String get realtyOpenMap => 'Abrir el mapa';

  @override
  String get realtyFloorPlan => 'Plano';

  @override
  String get realtyTour => 'Recórrela por dentro';

  @override
  String get realtyTourHint => 'Arrastra para mirar alrededor';

  @override
  String get realtyVideo => 'Ver el vídeo';

  @override
  String get realtyInstalments => 'Tus cuotas';

  @override
  String get realtyDown => 'Entrada';

  @override
  String realtyOverYears(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'En $count años',
      one: 'En $count año',
    );
    return '$_temp0';
  }

  @override
  String get realtyEvery1 => 'al mes';

  @override
  String get realtyEvery3 => 'cada 3 meses';

  @override
  String get realtyEvery6 => 'cada 6 meses';

  @override
  String get realtyEvery12 => 'al año';

  @override
  String get realtyPlanNote => 'La entrada y las cuotas suman el precio.';

  @override
  String get realtyBookVisit => 'Reservar visita';

  @override
  String get realtyAsk => 'Hacer una pregunta';

  @override
  String get realtyAskHint => '¿Qué quieres saber?';

  @override
  String get realtySend => 'Enviar';

  @override
  String get realtyAsked => 'Enviado. La oficina te contactará.';

  @override
  String get realtyChooseDay => 'Elige el día';

  @override
  String get realtyChooseTime => 'Elige la hora';

  @override
  String get realtyNote => '¿Algo que debamos saber? (opcional)';

  @override
  String get realtyVisitBooked => 'Visita reservada';

  @override
  String get realtyVisitBookedText => 'La oficina la confirmará pronto.';

  @override
  String get realtyNoSlots =>
      'No hay horas disponibles ahora. Contacta con la oficina.';

  @override
  String get realtyCall => 'Llamar';

  @override
  String get realtySearchHint => 'Proyecto, zona o número';

  @override
  String get realtyAny => 'Todos';

  @override
  String get realtyBudget => 'Presupuesto';

  @override
  String realtyUpTo(String price) {
    return 'Hasta $price';
  }

  @override
  String get realtyKind => 'Tipo';

  @override
  String get realtyBedroomsLabel => 'Dormitorios';

  @override
  String get realtyBathroomsLabel => 'Baños';

  @override
  String get realtyAreaLabel => 'Superficie';

  @override
  String get realtyPriceLabel => 'Precio';

  @override
  String get realtyFloorLabel => 'Planta';

  @override
  String realtyAtLeast(int count) {
    return '$count+';
  }

  @override
  String realtyShowHomes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Ver $count viviendas',
      one: 'Ver $count vivienda',
      zero: 'Sin viviendas',
    );
    return '$_temp0';
  }

  @override
  String realtyAvailableCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count viviendas disponibles',
      one: '$count vivienda disponible',
      zero: 'Sin disponibles',
    );
    return '$_temp0';
  }

  @override
  String realtyBedrooms(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count dormitorios',
      one: '$count dormitorio',
    );
    return '$_temp0';
  }

  @override
  String get realtyClear => 'Borrar';

  @override
  String get realtyFilters => 'Filtrar';

  @override
  String get realtySortArea => 'Más grandes primero';

  @override
  String get realtyNothing => 'Sin resultados';

  @override
  String get realtyNothingText => 'Cambia la búsqueda o pregunta a la oficina.';

  @override
  String get realtySavedEmpty => 'Nada guardado aún';

  @override
  String get realtySavedEmptyText =>
      'Toca el corazón para guardar viviendas aquí y compararlas.';

  @override
  String get realtyCompare => 'Comparar';

  @override
  String get realtyCompareText => 'Elige dos o tres viviendas.';

  @override
  String get realtySave => 'Guardar';

  @override
  String get realtyUnsave => 'Quitar de guardados';

  @override
  String get realtyVisits => 'Mis visitas';

  @override
  String get realtyVisitRequested => 'Pendiente de confirmar';

  @override
  String get realtyVisitConfirmed => 'Confirmada';

  @override
  String get realtyVisitDone => 'Visitada';

  @override
  String get realtyVisitMissed => 'No realizada';

  @override
  String get realtyVisitCancelled => 'Cancelada';

  @override
  String get realtyCancelVisit => 'Cancelar la visita';

  @override
  String get realtyCancelVisitSure => '¿Cancelar esta visita?';

  @override
  String realtyContract(String number) {
    return 'Contrato $number';
  }

  @override
  String get realtyContractRead => 'Leer y aceptar';

  @override
  String get realtyPaid => 'Pagado';

  @override
  String get realtyLeft => 'Pendiente';

  @override
  String realtyNextPayment(String amount, String date) {
    return 'Próximo pago: $amount, $date';
  }

  @override
  String get realtyLate => 'Vencido';

  @override
  String get realtyPayments => 'Pagos';

  @override
  String realtyInstalmentN(String n) {
    return 'Cuota $n';
  }

  @override
  String get realtyTerms => 'Condiciones';

  @override
  String get realtyAgree => 'He leído el contrato y lo acepto.';

  @override
  String get realtyFullName => 'Tu nombre completo';

  @override
  String get realtySign => 'Aceptar y firmar';

  @override
  String realtySigned(String date, String name) {
    return 'Firmado por $name, $date';
  }

  @override
  String get realtySignedDone => 'Firmado. ¡Enhorabuena por tu nueva casa!';

  @override
  String get realtyMineEmpty => 'Aquí verás tus visitas y tu contrato';

  @override
  String get realtySignInText =>
      'Inicia sesión para seguir tus visitas, tu contrato y tus pagos.';

  @override
  String get realtyNoProjects => 'Los primeros proyectos están en camino';

  @override
  String get realtyOffice => 'Habla con nosotros';

  @override
  String get hsTabHome => 'Servicios';

  @override
  String get hsTabOrders => 'Mis solicitudes';

  @override
  String get hsTabWork => 'Mi trabajo';

  @override
  String get hsYourAddress => 'Tu dirección';

  @override
  String get hsSetAddress => 'Indica tu dirección';

  @override
  String get hsChangeAddress => 'Cambiar dirección';

  @override
  String hsNearestJob(String job) {
    return '$job más cercano';
  }

  @override
  String get hsNearYou => 'Más cerca de ti';

  @override
  String get hsTopRated => 'Mejor valorados';

  @override
  String get hsNew => 'Nuevo';

  @override
  String hsMeters(String m) {
    return '$m m';
  }

  @override
  String get hsAway => 'de distancia';

  @override
  String get hsNotServed => 'Aún no trabajamos en esta dirección.';

  @override
  String get hsNobodyNear =>
      'Ahora no hay nadie libre cerca de esta dirección.';

  @override
  String get hsConfirmAddress => 'Confirmar dirección';

  @override
  String get hsMoveMap => 'Mueve el mapa hasta tu puerta';

  @override
  String get hsSearchStreet => 'Buscar una calle';

  @override
  String get hsNoStreet => 'No hay ningún lugar con ese nombre';

  @override
  String get hsDoor => 'Piso, puerta o referencia';

  @override
  String get hsWhatProblem => '¿Cuál es el problema?';

  @override
  String get hsWhichService => '¿Qué necesitas?';

  @override
  String get hsOtherProblem => 'Otra cosa';

  @override
  String get hsDescribe => 'Descríbelo en pocas palabras';

  @override
  String get hsSend => 'Enviar solicitud';

  @override
  String get hsAddPhoto => 'Añadir una foto';

  @override
  String get hsCamera => 'Hacer una foto';

  @override
  String get hsGallery => 'Elegir de las fotos';

  @override
  String get hsNow => 'Ahora';

  @override
  String get hsWhen => '¿Cuándo?';

  @override
  String get hsDayOver => 'Ya no queda hora hoy. Elige otro día.';

  @override
  String hsFirstTo(String name) {
    return '$name la recibe primero';
  }

  @override
  String get hsCash => 'Efectivo';

  @override
  String get hsCard => 'Tarjeta';

  @override
  String hsAskFor(String name) {
    return 'Pedir a $name';
  }

  @override
  String get hsWorks => 'Foto de un trabajo anterior';

  @override
  String hsRatings(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count valoraciones',
      one: 'valoración',
      zero: 'sin valoraciones',
    );
    return '$_temp0';
  }

  @override
  String hsJobs(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'trabajos',
      one: 'trabajo',
    );
    return '$_temp0';
  }

  @override
  String hsPrices(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'ofertas',
      one: 'oferta',
    );
    return '$_temp0';
  }

  @override
  String get hsAsking =>
      'Hemos preguntado a los más cercanos. Sus precios llegarán aquí.';

  @override
  String hsUntil(String time) {
    return 'Los precios llegan hasta las $time';
  }

  @override
  String get hsTagNearest => 'El más cercano';

  @override
  String get hsTagCheapest => 'El precio más bajo';

  @override
  String get hsTagRated => 'El mejor valorado';

  @override
  String hsChoosePrice(String price) {
    return 'Elegir $price';
  }

  @override
  String get hsArrival => 'Llega en';

  @override
  String get hsWarranty => 'Garantía';

  @override
  String get hsPaying => 'Pago después';

  @override
  String hsDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count días',
      one: '1 día',
    );
    return '$_temp0';
  }

  @override
  String hsMinutes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'minutos',
      one: 'minuto',
    );
    return '$_temp0';
  }

  @override
  String get hsCancelRequest => 'Cancelar solicitud';

  @override
  String get hsCancelSure => '¿Cancelar esta solicitud?';

  @override
  String get hsWaitingPrices => 'Esperando precios';

  @override
  String hsChosen(String name) {
    return '$name se está preparando';
  }

  @override
  String hsOnTheWay(String name) {
    return '$name está en camino';
  }

  @override
  String hsArrived(String name) {
    return '$name está en la puerta';
  }

  @override
  String hsWorking(String name) {
    return '$name está trabajando';
  }

  @override
  String get hsDone => 'Terminado';

  @override
  String get hsCancelled => 'Cancelada';

  @override
  String get hsExpired => 'Nadie respondió a tiempo';

  @override
  String get hsAskAgain => 'Pedir otra vez';

  @override
  String get hsMessage => 'Mensaje';

  @override
  String get hsMessages => 'Mensajes';

  @override
  String get hsMessagesEmpty =>
      'Escribe lo que ayude: la entrada, el aparcamiento, el piso.';

  @override
  String get hsMessagesClosed =>
      'El trabajo terminó y la conversación está cerrada.';

  @override
  String get hsWrite => 'Escribe un mensaje';

  @override
  String hsHowWas(String name) {
    return '¿Qué tal $name?';
  }

  @override
  String get hsRateHint => '¿Algo que añadir? (opcional)';

  @override
  String get hsSendRating => 'Enviar valoración';

  @override
  String get hsThanks => 'Gracias';

  @override
  String hsPayNow(String price) {
    return 'Pagar $price';
  }

  @override
  String get hsPaid => 'Pagado';

  @override
  String get hsNotPaid => 'Aún sin pagar';

  @override
  String hsWarrantyUntil(String date) {
    return 'En garantía hasta el $date';
  }

  @override
  String get hsWarrantyOver => 'La garantía ha terminado';

  @override
  String get hsWarrantyJob => 'Gratis, en garantía';

  @override
  String get hsRepairAgain => 'Repararlo otra vez, gratis';

  @override
  String get hsRepairHint => '¿Qué ha vuelto a pasar?';

  @override
  String get hsComplain => 'Presentar una queja';

  @override
  String get hsComplainHint => 'Cuéntale a la empresa qué pasó';

  @override
  String get hsComplaintSent => 'La empresa ha recibido tu queja';

  @override
  String get hsComplaintOpen => 'Tu queja se está revisando';

  @override
  String get hsComplaintReply => 'Respuesta de la empresa';

  @override
  String get hsCallCompany => 'Llamar a la empresa';

  @override
  String get hsOrdersEmpty => 'Aquí verás lo que pidas, con su garantía.';

  @override
  String get hsWorkWithUs => 'Trabaja con nosotros';

  @override
  String get hsJoinTitle => 'Trabajo cerca de ti';

  @override
  String get hsJoinText =>
      'La gente cercana pide, tú envías tu precio y eliges hasta dónde vas.';

  @override
  String get hsJoin => 'Solicitar trabajo';

  @override
  String get hsJoinAgain => 'Solicitar otra vez';

  @override
  String get hsJoinClosed => 'Ahora no aceptamos a nadie nuevo';

  @override
  String get hsJoinClosedText => 'Llama a la empresa si ya trabajas con ella.';

  @override
  String get hsWaiting => 'Estamos revisando tus documentos';

  @override
  String get hsWaitingText => 'Te avisaremos cuando puedas empezar.';

  @override
  String get hsRefused => 'Tu solicitud no fue aceptada';

  @override
  String get hsRefusedText =>
      'Puedes cambiar lo que enviaste y solicitarlo otra vez.';

  @override
  String get hsPaused => 'Tu cuenta está en pausa';

  @override
  String get hsPausedText => 'La empresa la pausó. Llama para saber por qué.';

  @override
  String get hsOnline => 'Recibo solicitudes';

  @override
  String get hsOffline => 'Desconectado';

  @override
  String get hsNoneNear => 'No hay solicitudes cerca ahora';

  @override
  String get hsNoneNearText => 'Te avisaremos con la próxima.';

  @override
  String get hsYouAreOff => 'Estás desconectado';

  @override
  String get hsYouAreOffText =>
      'Actívalo arriba y las solicitudes cercanas llegarán aquí.';

  @override
  String get hsWorkArea => 'Tu zona de trabajo';

  @override
  String get hsMoveMapWork => 'Mueve el mapa a tu punto de partida';

  @override
  String get hsChooseOnMap => 'Elegir en el mapa';

  @override
  String get hsOnMap => 'En el mapa';

  @override
  String get hsMyPage => 'Tu página';

  @override
  String get hsAskedForYou => 'Ha preguntado por ti';

  @override
  String get hsSendPrice => 'Enviar tu precio';

  @override
  String get hsChangePrice => 'Cambiar tu precio';

  @override
  String get hsYourPrice => 'Tu precio';

  @override
  String hsYourPriceIs(String price) {
    return 'Tu precio: $price';
  }

  @override
  String get hsPriceSent => 'El cliente tiene tu precio';

  @override
  String get hsOfferNote => 'Unas palabras al cliente (opcional)';

  @override
  String get hsNone => 'Ninguna';

  @override
  String get hsPass => 'No es para mí';

  @override
  String get hsWithdraw => 'Retirar el precio';

  @override
  String get hsGo => 'Voy en camino';

  @override
  String get hsIAmThere => 'Estoy en la puerta';

  @override
  String get hsStart => 'Empezar el trabajo';

  @override
  String get hsStepDone => 'El trabajo está hecho';

  @override
  String get hsFinishSure => '¿Está terminado el trabajo?';

  @override
  String hsCollect(String price) {
    return 'Cobra $price en efectivo';
  }

  @override
  String get hsCollected => 'Cobrado, el trabajo está hecho';

  @override
  String get hsGiveBack => 'No puedo hacer este trabajo';

  @override
  String get hsGiveBackSure => '¿Dejar este trabajo? Se avisará al cliente.';

  @override
  String get hsDirections => 'Cómo llegar';

  @override
  String get hsStepNew => 'Nuevo';

  @override
  String get hsStepWay => 'En camino';

  @override
  String get hsStepThere => 'En la puerta';

  @override
  String get hsStepWorking => 'Trabajando';

  @override
  String get hsYours => 'Tu parte de este trabajo';

  @override
  String get hsNotRated => 'El cliente aún no lo ha valorado';

  @override
  String get hsYourPhoto => 'Tu foto';

  @override
  String get hsYourName => 'Tu nombre';

  @override
  String get hsWhatYouDo => '¿Qué haces?';

  @override
  String get hsPapers => 'Tus documentos';

  @override
  String get hsPapersText =>
      'Solo los ve la empresa, para comprobar quién eres.';

  @override
  String get hsAboutYou => 'Sobre ti';

  @override
  String get hsAboutYouHint =>
      'Tus años de trabajo y lo que mejor haces (opcional)';

  @override
  String get hsSendApplication => 'Enviar solicitud';

  @override
  String get hsYourWorks => 'Tus trabajos en fotos';

  @override
  String get hsSaid => 'Lo que dijo la gente';

  @override
  String get hsJobsTitle => 'Mis trabajos';

  @override
  String get hsNoJobs =>
      'No hay nada previsto. Aquí verás los trabajos que te den.';

  @override
  String get hsPastJobs => 'Anteriores';

  @override
  String get hsEarnings => 'Ganancias';

  @override
  String get hsOwedToYou => 'La empresa te debe';

  @override
  String get hsOwedText => 'Tu parte de los trabajos pagados con tarjeta.';

  @override
  String get hsYouOwe => 'Le debes a la empresa';

  @override
  String get hsYouOweText => 'Su parte del efectivo que cobraste.';

  @override
  String get hsToday => 'Hoy';

  @override
  String get hsWeek => '7 días';

  @override
  String get hsMonth => '30 días';

  @override
  String get hsRowJob => 'Trabajo pagado con tarjeta';

  @override
  String get hsRowShare => 'Parte de la empresa de un trabajo en efectivo';

  @override
  String get hsRowPaid => 'Pagado a ti';

  @override
  String get hsRowGiven => 'Pagaste a la empresa';

  @override
  String get hsRowOther => 'Ajuste de la empresa';
}
