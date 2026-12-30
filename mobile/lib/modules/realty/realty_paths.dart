/// 310 Where the real estate company's screens are.
abstract final class RealtyPaths {
  static const home = '/explore-homes';
  static const search = '/find-home';
  static const saved = '/saved-homes';
  static const mine = '/my-home';

  static String project(int id) => '/realty/project/$id';
  static String unit(int id) => '/realty/home/$id';
  static String tour(int id) => '/realty/home/$id/tour';
  static const compare = '/realty/compare';

  /// Booking a visit to a home, else to a project, else to the office.
  static String visit({int? unit, int? project}) => Uri(
    path: '/realty/visit',
    queryParameters: {
      if (unit != null) 'unit': '$unit',
      if (project != null) 'project': '$project',
    },
  ).toString();
  static String contract(int id) => '/realty/contract/$id';
}
