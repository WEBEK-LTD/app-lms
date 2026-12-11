/// 260 Where the car showroom's screens are. The tabs' screens (the cars,
/// the cars for rent, selling your car, the saved cars and the person's
/// bookings) and the ones opened from them; the car's page, its test drive
/// and its rental are at the addresses lib/core/routing/inner_screens.dart
/// gives Studio.
abstract final class ShowroomPaths {
  static const cars = '/cars';
  static const rent = '/rent-cars';
  static const sell = '/sell-car';
  static const saved = '/saved-cars';
  static const mine = '/my-showroom';

  static String car(int id) => '/showroom/car/$id';
  static String testDrive(int id) => '/showroom/car/$id/test-drive';
  static String rentCar(int id) => '/showroom/car/$id/rent';

  static const rentals = '/showroom/rentals';
  static String rental(int id) => '/showroom/rentals/$id';
  static const testDrives = '/showroom/test-drives';
  static String testDriveBooked(int id) => '/showroom/test-drives/$id';
  static const sellRequests = '/showroom/cars-offered';
  static String sellRequest(int id) => '/showroom/cars-offered/$id';
  static const inquiries = '/showroom/inquiries';
  static String inquiry(int id) => '/showroom/inquiries/$id';

  /// The person's own: their rentals, test drives, cars offered and
  /// inquiries.
  static bool isPersonal(String location) =>
      location.startsWith(rentals) ||
      location.startsWith(testDrives) ||
      location.startsWith(sellRequests) ||
      location.startsWith(inquiries);
}
