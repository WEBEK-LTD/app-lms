// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Spanish Castilian (`es`).
class AppLocalizationsEs extends AppLocalizations {
  AppLocalizationsEs([String locale = 'es']) : super(locale);

  @override
  String get appName => 'Comunidad Yallapp';

  @override
  String get commonComingSoon => 'Próximamente';

  @override
  String get commonComingSoonBody =>
      'Lo estamos creando. Llegará en una próxima actualización.';

  @override
  String get commonOk => 'Aceptar';

  @override
  String get commonCancel => 'Cancelar';

  @override
  String get commonSave => 'Guardar';

  @override
  String get commonRetry => 'Reintentar';

  @override
  String get commonClose => 'Cerrar';

  @override
  String get commonBack => 'Atrás';

  @override
  String get commonSeeAll => 'Ver todo';

  @override
  String get commonError => 'Algo salió mal. Inténtalo de nuevo.';

  @override
  String get commonOffline =>
      'Estás sin conexión. Revisa tu internet e inténtalo de nuevo.';

  @override
  String get commonEmpty => 'Aún no hay nada aquí.';

  @override
  String get langTitle => 'Idioma';

  @override
  String get langEnglish => 'English';

  @override
  String get langArabic => 'العربية';

  @override
  String get langTurkish => 'Türkçe';

  @override
  String get langFrench => 'Français';

  @override
  String get authHeadline1 => 'Crea apps.';

  @override
  String get authHeadline2 => 'Crea en equipo.';

  @override
  String get authPitch =>
      'Únete a más de 18.000 creadores de apps. Aprende, pregunta\ny muestra lo que creaste.';

  @override
  String get authBubbleNour => 'Hoy lancé mi tienda';

  @override
  String get authBubbleAccepted => 'Respuesta aceptada';

  @override
  String get authBubblePoints => '+25 puntos';

  @override
  String get authBubbleChallenge => 'Reto de invierno';

  @override
  String get authBubbleDays => 'Quedan 4 días';

  @override
  String get authContinueApple => 'Continuar con Apple';

  @override
  String get authContinueGoogle => 'Continuar con Google';

  @override
  String get authContinueYallapp => 'Continuar con Yallapp';

  @override
  String get authSignUpEmail => 'Registrarme con correo';

  @override
  String get authAlreadyMember => '¿Ya eres miembro?';

  @override
  String get authLogIn => 'Iniciar sesión';

  @override
  String get authSignUpTitle => 'Crea tu cuenta';

  @override
  String get authSignUpLine =>
      'Aprende, pregunta y muestra tus apps junto a más de 18.000 creadores.';

  @override
  String get authLogInTitle => 'Hola de nuevo';

  @override
  String get authLogInLine => 'Inicia sesión en tu cuenta de la Comunidad.';

  @override
  String get authName => 'Tu nombre';

  @override
  String get authEmail => 'Correo';

  @override
  String get authPassword => 'Contraseña';

  @override
  String get authCreateAccount => 'Crear cuenta';

  @override
  String get authForgot => '¿Olvidaste tu contraseña?';

  @override
  String get authResetSent =>
      'Si ese correo tiene una cuenta, ya va en camino un enlace para restablecerla.';

  @override
  String get authResetTitle => 'Restablecer contraseña';

  @override
  String get authSendLink => 'Enviar enlace';

  @override
  String get authNoAccount => '¿Primera vez aquí?';

  @override
  String get authOr => 'o';

  @override
  String get authNameNeeded => 'Escribe tu nombre.';

  @override
  String get authEmailInvalid => 'Escribe un correo válido.';

  @override
  String get authPasswordShort => 'Usa al menos 8 caracteres.';

  @override
  String get authTerms =>
      'Al continuar, aceptas las normas de la Comunidad y la política de privacidad.';

  @override
  String get authProviderNotReady =>
      'Este inicio de sesión no está configurado en esta compilación. Usa el correo por ahora.';

  @override
  String get tabHome => 'Inicio';

  @override
  String get tabQa => 'Preguntas';

  @override
  String get tabCreate => 'Crear';

  @override
  String get tabLearn => 'Aprender';

  @override
  String get tabGroups => 'Grupos';

  @override
  String get headerMenu => 'Menú';

  @override
  String get headerSearch => 'Buscar';

  @override
  String get headerMessages => 'Mensajes';

  @override
  String get headerNotifications => 'Notificaciones';

  @override
  String get headerProfile => 'Tu perfil';

  @override
  String get homeMorning => 'Buenos días';

  @override
  String get homeAfternoon => 'Buenas tardes';

  @override
  String get homeEvening => 'Buenas noches';

  @override
  String get homeRead => 'Leer';

  @override
  String get homeJoin => 'Únete ahora';

  @override
  String get homeStartTutorial => 'Empezar tutorial';

  @override
  String homeAnswers(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count respuestas',
      one: '$count respuesta',
    );
    return '$_temp0';
  }

  @override
  String get homeTeam => 'Equipo Yallapp';

  @override
  String get homeDays => 'días';

  @override
  String get homeHours => 'h';

  @override
  String get homeMinutes => 'min';

  @override
  String get homeStoryLive => 'En vivo el jue.';

  @override
  String get homeStoryTutorial => 'Tutorial nuevo';

  @override
  String get homeStoryShowcase => 'Galería';

  @override
  String get homeStoryTip => 'Consejo del día';

  @override
  String get homeStoryNews => 'Novedades';

  @override
  String get homeFeedEmpty =>
      'Aquí aparecerán las preguntas y los tutoriales de la comunidad.';

  @override
  String get menuCommunity => 'Comunidad';

  @override
  String get menuHome => 'Inicio';

  @override
  String get menuQa => 'Preguntas';

  @override
  String get menuTutorials => 'Tutoriales';

  @override
  String get menuAcademy => 'Academia';

  @override
  String get menuShowcase => 'Galería';

  @override
  String get menuChallenges => 'Retos';

  @override
  String get menuGroups => 'Grupos';

  @override
  String get menuFriends => 'Amigos';

  @override
  String get menuPros => 'Pros';

  @override
  String get menuEvents => 'Eventos';

  @override
  String get menuYourGroups => 'Tus grupos';

  @override
  String get menuGroupsSoon =>
      'Los grupos llegarán en una próxima actualización.';

  @override
  String get menuLight => 'Claro';

  @override
  String get menuDark => 'Oscuro';

  @override
  String get menuSaved => 'Guardados';

  @override
  String get menuSettings => 'Configuración';

  @override
  String get menuLogOut => 'Cerrar sesión';

  @override
  String menuPoints(int points) {
    final intl.NumberFormat pointsNumberFormat =
        intl.NumberFormat.decimalPattern(localeName);
    final String pointsString = pointsNumberFormat.format(points);

    return '$pointsString pts';
  }

  @override
  String get createTitle => 'Crear';

  @override
  String get createAsk => 'Hacer una pregunta';

  @override
  String get createAskLine =>
      'Recibe respuestas de la comunidad y del equipo Yallapp.';

  @override
  String get createShowcase => 'Muestra tu app';

  @override
  String get createShowcaseLine => 'Comparte lo que creaste con Yallapp.';

  @override
  String get createChallenge => 'Únete a un reto';

  @override
  String get createChallengeLine => 'Crea sobre un tema y gana.';

  @override
  String get profileTitle => 'Perfil';

  @override
  String get profileEdit => 'Editar perfil';

  @override
  String get profileFollowers => 'Seguidores';

  @override
  String get profileFollowing => 'Siguiendo';

  @override
  String get profileFriends => 'Amigos';

  @override
  String get profilePoints => 'Puntos';

  @override
  String get profileAnswers => 'Respuestas';

  @override
  String get profileQuestions => 'Preguntas';

  @override
  String get profileBadges => 'Insignias';

  @override
  String get profileNoBadges =>
      'Aún no hay insignias. Responde, enseña y crea para ganarlas.';

  @override
  String get profileBadgeGold => 'Desarrollador Pro';

  @override
  String get profileBadgeGreen => 'Negocio verificado';

  @override
  String get profileBadgeBlue => 'Miembro activo';

  @override
  String get profileSkills => 'Habilidades';

  @override
  String get profileApps => 'Apps en Yallapp';

  @override
  String get profileNoApps => 'Aún no hay apps vinculadas.';

  @override
  String get profileLinkYallapp => 'Vincula tu cuenta de Yallapp';

  @override
  String get profileLinkLine =>
      'Muestra las apps que creaste y opta a insignias.';

  @override
  String get profileLinkOpened =>
      'Confirma el vínculo en la página que se abrió y vuelve.';

  @override
  String profileJoined(String date) {
    return 'Se unió el $date';
  }

  @override
  String get profileBio => 'Biografía';

  @override
  String get profileName => 'Nombre';

  @override
  String get profileUsername => 'Nombre de usuario';

  @override
  String get profileAddSkill => 'Añadir habilidad';

  @override
  String get profileChangePhoto => 'Cambiar foto';

  @override
  String get profileSaved => 'Perfil guardado.';

  @override
  String get profileTeam => 'Equipo Yallapp';

  @override
  String get socialFollow => 'Seguir';

  @override
  String get socialFollowingState => 'Siguiendo';

  @override
  String get socialFollowsYou => 'Te sigue';

  @override
  String get socialAddFriend => 'Añadir amigo';

  @override
  String get socialRequested => 'Solicitado';

  @override
  String get socialAccept => 'Aceptar';

  @override
  String get socialDecline => 'Rechazar';

  @override
  String get socialFriendsState => 'Amigos';

  @override
  String get socialRemoveFriend => 'Quitar amigo';

  @override
  String get socialCancelRequest => 'Cancelar solicitud';

  @override
  String get socialUnfollow => 'Dejar de seguir';

  @override
  String get socialBlock => 'Bloquear';

  @override
  String get socialUnblock => 'Desbloquear';

  @override
  String socialBlockConfirm(String name) {
    return '¿Bloquear a $name? No verá tus publicaciones ni podrá escribirte, y tú no verás las suyas.';
  }

  @override
  String get socialBlockedNote => 'Bloqueaste a este miembro.';

  @override
  String get socialReport => 'Denunciar';

  @override
  String get socialReportTitle => '¿Por qué lo denuncias?';

  @override
  String get socialReasonSpam => 'Spam o anuncios';

  @override
  String get socialReasonHarassment => 'Acoso o intimidación';

  @override
  String get socialReasonHate => 'Discurso de odio';

  @override
  String get socialReasonMisinformation => 'Información falsa';

  @override
  String get socialReasonImpersonation => 'Se hace pasar por otra persona';

  @override
  String get socialReasonInappropriate => 'Contenido inapropiado';

  @override
  String get socialReasonOther => 'Otra cosa';

  @override
  String get socialReportNote => '¿Algo que añadir? (opcional)';

  @override
  String get socialReportSend => 'Enviar denuncia';

  @override
  String get socialReportSent =>
      'Gracias. Nuestro equipo de moderación lo revisará.';

  @override
  String get socialFriendRequests => 'Solicitudes de amistad';

  @override
  String get socialNoRequests => 'No hay solicitudes de amistad.';

  @override
  String get socialNoFollowers => 'Aún no hay seguidores.';

  @override
  String get socialNoFollowing => 'Aún no sigue a nadie.';

  @override
  String get socialNoFriends => 'Aún no hay amigos.';

  @override
  String get socialMore => 'Más';

  @override
  String get settingsTitle => 'Configuración';

  @override
  String get settingsAccount => 'Cuenta';

  @override
  String get settingsAppearance => 'Apariencia';

  @override
  String get settingsSystem => 'Ajuste del teléfono';

  @override
  String get settingsLight => 'Claro';

  @override
  String get settingsDark => 'Oscuro';

  @override
  String get settingsBlocked => 'Miembros bloqueados';

  @override
  String get settingsNoBlocked => 'No has bloqueado a nadie.';

  @override
  String get settingsYallapp => 'Cuenta de Yallapp';

  @override
  String get settingsLinked => 'Vinculada';

  @override
  String get settingsNotLinked => 'No vinculada';

  @override
  String get settingsLink => 'Vincular';

  @override
  String get settingsUnlink => 'Desvincular';

  @override
  String get settingsUnlinkConfirm =>
      '¿Desvincular tu cuenta de Yallapp? Tus apps saldrán de tu perfil, y las insignias que las requieren se quitarán.';

  @override
  String get linkSuggestTitle =>
      'Encontramos tu cuenta de Yallapp. ¿Vincularla?';

  @override
  String linkSuggestNamed(String name) {
    return 'Encontramos tu cuenta de Yallapp, $name. ¿Vincularla?';
  }

  @override
  String get linkSuggestLine => 'Tus apps se mostrarán en tu perfil.';

  @override
  String get linkSuggestLink => 'Vincular';

  @override
  String get linkSuggestDismiss => 'Descartar';

  @override
  String get linkSuggestDone => 'Vinculada a Yallapp.';

  @override
  String get settingsAbout => 'Acerca de';

  @override
  String get settingsPrivacy => 'Política de privacidad';

  @override
  String settingsVersion(String version) {
    return 'Versión $version';
  }

  @override
  String get settingsLogOutConfirm =>
      '¿Cerrar sesión en la Comunidad Yallapp en este teléfono?';

  @override
  String get savedEmpty =>
      'Aquí aparecerán las preguntas y los tutoriales que guardes.';

  @override
  String get profileApply => 'Solicitar';

  @override
  String get profileApplyLine =>
      'Tienes 5 apps o más en Yallapp. Solicita la insignia de Desarrollador Pro.';

  @override
  String get commonShowMore => 'Ver más';

  @override
  String get settingsEmail => 'Correo';

  @override
  String get settingsEmailUnconfirmed => 'Sin confirmar';

  @override
  String get settingsResend => 'Enviar el enlace de nuevo';

  @override
  String get settingsResent => 'Enviado. Revisa tu bandeja de entrada.';

  @override
  String get settingsDeleteAccount => 'Eliminar cuenta';

  @override
  String get settingsDeleteLine =>
      'Esto elimina de inmediato tu perfil, seguidos y amigos. Tus preguntas y respuestas se quedan, a nombre de “Miembro eliminado”.';

  @override
  String get settingsDeletePassword => 'Tu contraseña';

  @override
  String get settingsDeleteConfirm => 'Eliminar mi cuenta';

  @override
  String get openingTag => 'Crea apps. Crea en equipo.';

  @override
  String get socialReasonMisleading => 'Engañoso o estafa';

  @override
  String get qaTitle => 'Preguntas';

  @override
  String get qaAskQuestion => 'Hacer una pregunta';

  @override
  String qaViews(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count vistas',
      one: '$count vista',
    );
    return '$_temp0';
  }

  @override
  String qaAnswerCount(int count) {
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
  String qaReplyCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count respuestas',
      one: '$count respuesta',
      zero: 'Responder',
    );
    return '$_temp0';
  }

  @override
  String get qaAccepted => 'Aceptado';

  @override
  String get qaOfficial => 'Oficial';

  @override
  String get qaJustNow => 'ahora';

  @override
  String qaMinutes(int count) {
    return '$count min';
  }

  @override
  String qaHours(int count) {
    return '$count h';
  }

  @override
  String qaDays(int count) {
    return '$count d';
  }

  @override
  String qaAgo(String time) {
    return 'hace $time';
  }

  @override
  String get qaSave => 'Guardar';

  @override
  String get qaSaved => 'Guardado';

  @override
  String get qaVoteUp => 'Voto positivo';

  @override
  String get qaVoteDown => 'Voto negativo';

  @override
  String get qaAccept => 'Aceptar esta respuesta';

  @override
  String get qaUnaccept => 'Deshacer aceptación';

  @override
  String get qaWriteAnswer => 'Escribir una respuesta';

  @override
  String get qaAnswerHint => 'Comparte lo que te funcionó…';

  @override
  String get qaPost => 'Publicar';

  @override
  String get qaReplyHint => 'Escribe una respuesta…';

  @override
  String get qaPending =>
      'En revisión. Los demás la verán cuando la apruebe un moderador.';

  @override
  String qaTooShort(int count) {
    return 'Escribe al menos $count caracteres.';
  }

  @override
  String get qaOwnVote => 'No puedes votar tu propia publicación.';

  @override
  String get qaReport => 'Denunciar';

  @override
  String get qaRankNewcomer => 'Principiante';

  @override
  String get qaRankMember => 'Miembro';

  @override
  String get qaRankContributor => 'Colaborador';

  @override
  String get qaRankExpert => 'Experto';

  @override
  String get qaRankPro => 'Pro';

  @override
  String get qaFilterAll => 'Todo';

  @override
  String get qaFilterUnanswered => 'Sin responder';

  @override
  String get qaFilterAnswered => 'Respondidas';

  @override
  String get qaFilterOfficial => 'Respuestas oficiales';

  @override
  String get qaFilterFollowing => 'Siguiendo';

  @override
  String get qaSortActive => 'Activas';

  @override
  String get qaSortNewest => 'Más recientes';

  @override
  String get qaSortVotes => 'Más votadas';

  @override
  String get qaEmpty => 'Aún no hay preguntas aquí. Haz la primera.';

  @override
  String get qaAskTitleLabel => 'Tu pregunta';

  @override
  String get qaAskTitleHint => '¿Cómo puedo…?';

  @override
  String get qaAskBodyLabel => 'Detalles';

  @override
  String get qaAskBodyHint => '¿Qué intentas hacer y qué has probado?';

  @override
  String get qaAskSection => 'Sección';

  @override
  String get qaAskTags => 'Etiquetas (hasta 5)';

  @override
  String get qaAskLanguage => 'Idioma';

  @override
  String get qaSimilarTitle => '¿Ya se preguntó?';

  @override
  String get qaSimilarBody =>
      'Estas se parecen a la tuya. Quizá alguna ya tenga tu respuesta.';

  @override
  String get qaAskSend => 'Publicar pregunta';

  @override
  String get qaSearchHint => 'Buscar preguntas y tutoriales';

  @override
  String qaSearchEmpty(String query) {
    return 'Nada coincide con “$query”.';
  }

  @override
  String get qaSearchQuestions => 'Preguntas';

  @override
  String get qaSearchTutorials => 'Tutoriales';

  @override
  String get tutTitle => 'Aprender';

  @override
  String get tutSubtitle => 'Tutoriales oficiales del equipo Yallapp';

  @override
  String get tutArticle => 'Artículo';

  @override
  String get tutVideo => 'Video';

  @override
  String get tutAllKinds => 'Todo';

  @override
  String get tutLevelBeginner => 'Principiante';

  @override
  String get tutLevelIntermediate => 'Intermedio';

  @override
  String get tutLevelAdvanced => 'Avanzado';

  @override
  String get tutAnyLevel => 'Cualquier nivel';

  @override
  String get tutAnyLanguage => 'Cualquier idioma';

  @override
  String tutMinRead(int count) {
    return '$count min de lectura';
  }

  @override
  String get tutWatch => 'Ver el video';

  @override
  String get tutOfficial => 'Oficial';

  @override
  String get tutEmpty => 'Aún no hay tutoriales aquí.';

  @override
  String get tutCannotOpen => 'No se pudo abrir el video.';

  @override
  String get verifyTitle => 'Desarrollador Pro';

  @override
  String get verifyIntro =>
      'La insignia dorada para miembros que han creado 5 apps o más con Yallapp. Las plantillas de Studio Market cuentan.';

  @override
  String get verifyNotLinked =>
      'Primero vincula tu cuenta de Yallapp. Tus apps vienen de ella, así solo cuentan las tuyas.';

  @override
  String get verifyLink => 'Vincular mi cuenta de Yallapp';

  @override
  String verifyProgress(int count, int needed) {
    return '$count de $needed apps';
  }

  @override
  String verifyNeedMore(int needed) {
    return 'Podrás solicitarla cuando tu cuenta de Yallapp tenga $needed apps.';
  }

  @override
  String get verifyHasGold =>
      'Eres Desarrollador Pro. La insignia dorada aparece junto a tu nombre.';

  @override
  String get verifyPending =>
      'Estamos revisando tu solicitud. Te avisaremos en cualquier caso.';

  @override
  String verifySentOn(String date) {
    return 'Enviada el $date';
  }

  @override
  String get verifyRejected => 'Tu última solicitud no se aprobó.';

  @override
  String verifyReason(String reason) {
    return 'Motivo: $reason';
  }

  @override
  String get verifyFullName => 'Nombre completo (como en tu identificación)';

  @override
  String get verifyIdProof => 'Comprobante de identidad';

  @override
  String get verifyIdProofHint =>
      'Una foto de tu documento de identidad o pasaporte. Solo la ve el equipo que revisa tu solicitud.';

  @override
  String get verifyPickId => 'Elegir foto';

  @override
  String get verifyChangeId => 'Cambiar';

  @override
  String get verifyPortfolio => 'Enlaces de portafolio (hasta 5)';

  @override
  String get verifyAddLink => 'Añadir enlace';

  @override
  String get verifyApps => 'Tus apps';

  @override
  String get verifyAppsFrom => 'De tu cuenta de Yallapp vinculada';

  @override
  String get verifyTemplate => 'Plantilla';

  @override
  String get verifySend => 'Enviar mi solicitud';

  @override
  String get verifyNameNeeded => 'Escribe tu nombre completo.';

  @override
  String get verifyIdNeeded => 'Añade una foto de tu identificación.';

  @override
  String get verifyBadLink => 'Los enlaces empiezan con https://';

  @override
  String get verifySent => 'Enviada. Te avisaremos cuando se revise.';

  @override
  String get notifTitle => 'Notificaciones';

  @override
  String get notifMarkAll => 'Marcar todo como leído';

  @override
  String get notifEmpty =>
      'Nada nuevo. Las respuestas, los seguidores y las insignias aparecen aquí.';

  @override
  String get notifUnread => 'Sin leer';

  @override
  String get notifAll => 'Todo';

  @override
  String get notifEmail => 'Enviarme un correo sobre';

  @override
  String get notifEmailBody =>
      'Las notificaciones siempre aparecen aquí. Elige cuáles llegan también por correo.';

  @override
  String get notifKindAnswer => 'Respuestas a mis preguntas';

  @override
  String get notifKindAccepted => 'Aceptan mi respuesta';

  @override
  String get notifKindOfficial => 'Respuestas oficiales';

  @override
  String get notifKindFriend => 'Solicitudes de amistad';

  @override
  String get notifKindFollow => 'Nuevos seguidores';

  @override
  String get notifKindBadge => 'Insignias';

  @override
  String get notifKindVerification => 'Mi solicitud de verificación';

  @override
  String get notifKindOther => 'Otro';

  @override
  String get qaSearchMembers => 'Miembros';

  @override
  String get qaSearchTags => 'Etiquetas';

  @override
  String get qaAcceptShort => 'Aceptar';

  @override
  String get feedForYou => 'Para ti';

  @override
  String get feedLatest => 'Lo último';

  @override
  String get feedFollowing => 'Siguiendo';

  @override
  String get feedFollowingEmpty =>
      'Aquí aparecen las publicaciones de los miembros que sigues.';

  @override
  String get postTitle => 'Publicar';

  @override
  String get postNew => 'Nueva publicación';

  @override
  String get postHint => 'Comparte algo con la comunidad';

  @override
  String get postPublish => 'Publicar';

  @override
  String postPhotos(int n, int max) {
    return 'Fotos $n/$max';
  }

  @override
  String get postVideo => 'Video';

  @override
  String get postPickPoster => 'Elegir foto de portada';

  @override
  String get postVideoReady => 'Video y portada listos';

  @override
  String get postPending => 'En revisión';

  @override
  String get postMore => 'Más';

  @override
  String get postLike => 'Me gusta';

  @override
  String get postComments => 'Comentarios';

  @override
  String get postShare => 'Compartir';

  @override
  String get postSave => 'Guardar';

  @override
  String get postDelete => 'Eliminar';

  @override
  String get postDeleteConfirm => '¿Eliminar esta publicación?';

  @override
  String get postReport => 'Denunciar';

  @override
  String get postLinkCopied => 'Enlace copiado';

  @override
  String get postNoComments => 'Aún no hay comentarios. Escribe el primero.';

  @override
  String get postReply => 'Responder';

  @override
  String postReplyingTo(String name) {
    return 'Respondiendo a $name';
  }

  @override
  String get postCommentHint => 'Escribe un comentario';

  @override
  String get postSend => 'Enviar';

  @override
  String get postSaved => 'Publicaciones guardadas';

  @override
  String get createPost => 'Escribir publicación';

  @override
  String get createPostLine => 'Texto, hasta 10 fotos o un video';

  @override
  String get createStory => 'Añadir historia';

  @override
  String get createStoryLine => 'Una foto o video corto durante 24 horas';

  @override
  String get storyYours => 'Tu historia';

  @override
  String get storyAddPhoto => 'Foto';

  @override
  String get storyAddVideo => 'Video corto';

  @override
  String get storyAdded => 'Tu historia estará visible 24 horas';

  @override
  String storyViews(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n vistas',
      one: '$n vista',
    );
    return '$_temp0';
  }

  @override
  String get postSavedEmpty => 'Aquí aparecerán las publicaciones que guardes.';

  @override
  String get msgNew => 'Nuevo mensaje';

  @override
  String get msgEmpty =>
      'Aún no hay conversaciones. Escribe a un miembro desde su perfil o empieza una aquí.';

  @override
  String get msgDeleted => 'Mensaje eliminado';

  @override
  String get msgPhoto => 'Foto';

  @override
  String get msgStart => 'Empezar';

  @override
  String get msgGroupTitle => 'Nombre del grupo (opcional)';

  @override
  String msgPickPeople(int n, int max) {
    return 'Elegidos $n de $max';
  }

  @override
  String get msgNotAllowed => 'No puedes escribir a este miembro.';

  @override
  String get msgHint => 'Mensaje';

  @override
  String get msgSeen => 'Visto';

  @override
  String get msgMute => 'Silenciar notificaciones';

  @override
  String get msgUnmute => 'Activar notificaciones';

  @override
  String get msgRename => 'Cambiar nombre del grupo';

  @override
  String get msgReport => 'Denunciar la conversación';

  @override
  String get msgLeave => 'Salir del grupo';

  @override
  String get msgHide => 'Ocultar la conversación';

  @override
  String get msgBlocked => 'No puedes responder en esta conversación.';

  @override
  String get msgMessage => 'Mensaje';

  @override
  String get groupCreate => 'Nuevo grupo';

  @override
  String get groupDiscover => 'Descubrir';

  @override
  String get groupNoneYet => 'Aún no te has unido a ningún grupo.';

  @override
  String get groupAll => 'Todos los grupos';

  @override
  String groupMembers(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n miembros',
      one: '$n miembro',
    );
    return '$_temp0';
  }

  @override
  String get groupMembersTitle => 'Miembros';

  @override
  String get groupName => 'Nombre';

  @override
  String get groupAbout => 'De qué trata el grupo';

  @override
  String get groupPrivate => 'Privado';

  @override
  String get groupPublic => 'Público';

  @override
  String get groupPrivateLine =>
      'Se entra por solicitud; solo los miembros ven sus publicaciones.';

  @override
  String get groupPublicLine => 'Cualquiera puede unirse y leerlo.';

  @override
  String get groupCreateNotAllowed => 'Tu cuenta aún no puede crear grupos.';

  @override
  String get groupJoin => 'Unirme';

  @override
  String get groupAskToJoin => 'Solicitar unirme';

  @override
  String get groupRequested => 'Solicitado';

  @override
  String get groupLeave => 'Salir';

  @override
  String get groupOwnerMustTransfer =>
      'Cede el grupo a otro miembro antes de salir.';

  @override
  String get groupWrite => 'Escribe en el grupo';

  @override
  String get groupJoinToRead =>
      'Este grupo es privado. Únete para leer sus publicaciones.';

  @override
  String get groupNoPosts => 'Aún no hay publicaciones.';

  @override
  String get groupCover => 'Cambiar la portada';

  @override
  String get groupRequests => 'Solicitudes para unirse';

  @override
  String get groupDecline => 'Rechazar';

  @override
  String get groupOwner => 'Propietario';

  @override
  String get groupModerator => 'Moderador';

  @override
  String get groupMakeModerator => 'Hacer moderador';

  @override
  String get groupMakeMember => 'Volver a hacer miembro';

  @override
  String get groupHandOver => 'Ceder el grupo';

  @override
  String get groupRemove => 'Quitar del grupo';

  @override
  String get pushTitle => 'Notificaciones push';

  @override
  String get pushBody =>
      'Elige qué llega a tu teléfono. La lista de la app y tus opciones de correo no cambian.';

  @override
  String get pushOpen => 'Abrir';

  @override
  String get pushKindMessage => 'Mensajes';

  @override
  String get pushKindComment => 'Comentarios en mis publicaciones';

  @override
  String get pushKindReply => 'Respuestas a mis comentarios';

  @override
  String get pushKindLike => 'Me gusta en mis publicaciones';

  @override
  String get pushKindGroup => 'Solicitudes e invitaciones de grupos';

  @override
  String get showcaseTitle => 'Galería';

  @override
  String get showcaseAll => 'Todo';

  @override
  String get showcaseNewest => 'Más recientes';

  @override
  String get showcaseMostLiked => 'Con más me gusta';

  @override
  String get showcaseTypeStore => 'Tiendas';

  @override
  String get showcaseTypeAcademy => 'Academias';

  @override
  String get showcaseTypeBooking => 'Reservas';

  @override
  String get showcaseMadeWith => 'Hecho con Yallapp';

  @override
  String get showcaseLike => 'Me gusta';

  @override
  String get showcaseLiked => 'Te gusta';

  @override
  String get showcaseAppStore => 'App Store';

  @override
  String get showcasePlay => 'Google Play';

  @override
  String get showcaseWebsite => 'Sitio web';

  @override
  String get showcaseEmpty => 'Aún no hay apps aquí.';

  @override
  String get academyTitle => 'Academia';

  @override
  String get academyLocked => 'Bloqueado';

  @override
  String get academyLockedNote =>
      'Este curso aún no está abierto en tu cuenta.';

  @override
  String get academyFree => 'Abrir';

  @override
  String get academyComplete => 'Marcar como hecho';

  @override
  String get academyDone => 'Listo';

  @override
  String get academyWatch => 'Ver la lección';

  @override
  String get academyCertificate => 'Tu certificado';

  @override
  String get academyEmpty => 'Aún no hay cursos.';

  @override
  String get challengesTitle => 'Retos';

  @override
  String get challengeUpcoming => 'Próximas';

  @override
  String get challengeOpen => 'Abierto';

  @override
  String get challengeVoting => 'Votación';

  @override
  String get challengeClosed => 'Cerrado';

  @override
  String get challengeRules => 'Reglas';

  @override
  String get challengeEntriesTitle => 'Participaciones';

  @override
  String get challengeWinners => 'Ganadores';

  @override
  String get challengeVote => 'Votar';

  @override
  String get challengeVoted => 'Votado';

  @override
  String get challengeEnter => 'Participar con un enlace';

  @override
  String get challengeEnterHint => 'Enlace a tu app';

  @override
  String get challengeEntered => 'Ya participas';

  @override
  String get challengeSend => 'Enviar';

  @override
  String get challengeEmpty => 'No hay retos en este momento.';

  @override
  String get challengeCardTitle => 'El reto de esta semana';

  @override
  String get boardTitle => 'Clasificación';

  @override
  String get boardWeek => 'Esta semana';

  @override
  String get boardAll => 'Histórico';

  @override
  String get prosTitle => 'Pros';

  @override
  String get proAvailable => 'Disponible';

  @override
  String get proBusy => 'Ocupado';

  @override
  String get proUnavailable => 'No acepta trabajos';

  @override
  String get proAvailableOnly => 'Disponibles ahora';

  @override
  String get proServices => 'Servicios';

  @override
  String get proPortfolio => 'Portafolio';

  @override
  String get proSkills => 'Habilidades';

  @override
  String get proHire => 'Enviar propuesta de trabajo';

  @override
  String get proHireHint => '¿Qué necesitas? Mínimo 10 caracteres.';

  @override
  String get proHireSent => 'Enviada. Tu conversación con el pro está abierta.';

  @override
  String get proDirect =>
      'Tú y el pro acuerdan el trabajo y las condiciones entre sí.';

  @override
  String get prosEmpty => 'Aún no hay pros.';

  @override
  String get jobsTitle => 'Empleos';

  @override
  String get jobRemote => 'Remoto';

  @override
  String get jobFullTime => 'Tiempo completo';

  @override
  String get jobPartTime => 'Medio tiempo';

  @override
  String get jobContract => 'Por contrato';

  @override
  String get jobFreelance => 'Freelance';

  @override
  String get jobInternship => 'Prácticas';

  @override
  String get jobApply => 'Solicitar';

  @override
  String get jobApplyHint => 'Tu mensaje. Mínimo 10 caracteres.';

  @override
  String get jobApplied => 'Ya te postulaste';

  @override
  String get jobApplicantsTitle => 'Postulantes';

  @override
  String get jobsEmpty => 'No hay empleos en este momento.';

  @override
  String get eventsTitle => 'Eventos';

  @override
  String get eventAll => 'Todo';

  @override
  String get eventLive => 'En vivo';

  @override
  String get eventLiveNow => 'En directo ahora';

  @override
  String get eventOnline => 'En línea';

  @override
  String get eventInPerson => 'Presencial';

  @override
  String get eventFree => 'Gratis';

  @override
  String get eventRsvp => 'Voy a ir';

  @override
  String get eventGoing => 'Asistiré';

  @override
  String get eventNotGoing => 'No asistiré';

  @override
  String get eventCalendar => 'Añadir al calendario';

  @override
  String get eventJoin => 'Unirme';

  @override
  String get eventWatch => 'Ver';

  @override
  String get eventReplay => 'Ver la repetición';

  @override
  String get eventCancelled => 'Cancelada';

  @override
  String get eventComments => 'Comentarios';

  @override
  String get eventCommentHint => 'Di algo';

  @override
  String get eventsEmpty => 'No hay eventos próximos.';

  @override
  String showcaseLikes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count me gusta',
      one: '$count me gusta',
    );
    return '$_temp0';
  }

  @override
  String academyLessons(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count lecciones',
      one: '$count lección',
    );
    return '$_temp0';
  }

  @override
  String academyMinutes(int count) {
    return '$count min';
  }

  @override
  String academyProgress(int count) {
    return '$count % completado';
  }

  @override
  String challengeEntries(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count participaciones',
      one: '$count participación',
    );
    return '$_temp0';
  }

  @override
  String challengeReward(int count) {
    return '$count puntos';
  }

  @override
  String challengeVotes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count votos',
      one: '$count voto',
    );
    return '$_temp0';
  }

  @override
  String boardPoints(int count) {
    return '$count pts';
  }

  @override
  String proReviews(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count reseñas',
      one: '$count reseña',
    );
    return '$_temp0';
  }

  @override
  String proDone(int count) {
    return '$count hechos';
  }

  @override
  String jobApplicants(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count postulantes',
      one: '$count postulante',
    );
    return '$_temp0';
  }

  @override
  String eventGoingCount(int count) {
    return '$count asistirán';
  }

  @override
  String boardYou(int rank, int points) {
    return 'Tú: #$rank · $points pts';
  }

  @override
  String jobBudget(String budget) {
    return 'Presupuesto: $budget';
  }

  @override
  String challengeEnds(String date) {
    return 'Termina el $date';
  }

  @override
  String get profilePosts => 'Publicaciones';
}
