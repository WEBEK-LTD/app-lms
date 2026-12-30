import 'dart:math' as math;

/// One hanger: its hook on the rail (x, v), its swing (a, w), the hem that
/// comes later (b, wb), its turn (y) and the hem's (yh), and the tag, a small
/// pendulum of its own (t).
class Hanger {
  Hanger(this.i, {this.mass = 1});

  final int i;

  /// A coat is slower than a tee.
  final double mass;
  double x = 0, v = 0, acc = 0;
  double a = 0, w = 0, b = 0, wb = 0;
  double y = 0, wy = 0, yh = 0, wyh = 0;
  double t = 0, wt = 0;

  void still() {
    v = acc = a = w = b = wb = wy = wyh = t = wt = 0;
  }
}

/// The hand that holds a piece.
class RailHand {
  RailHand(this.it, this.fx, this.arm, this.c0) : px = it.x, off = fx - it.x;

  final Hanger it;
  double fx;
  double px;
  double off;
  final double arm;
  final double c0;
  bool slides = false;
}

/// 311 The rail. Hangers slide on brass, stick before they give, knock into
/// each other and swing; the one that comes to the middle turns to face you.
/// [c] is which piece is in the middle, as a running number.
class RailBody {
  RailBody(int count, {required int at, List<double>? mass})
    : items = [
        for (var i = 0; i < count; i++) Hanger(i, mass: mass?[i] ?? 1),
      ],
      at = at.clamp(0, math.max(0, count - 1)),
      c = at.clamp(0, math.max(0, count - 1)).toDouble();

  final List<Hanger> items;
  int at;
  double c;
  double vc = 0;
  RailHand? hand;
  int _pushAt = 0;
  double _push = 0;

  /// The room around the middle one, how close the others stand, and the
  /// height and width of a piece.
  double open = 100, sp = 16, gh = 300, gw = 276;
  static const yaw = 72 * math.pi / 180, back = .82;

  int get n => items.length;

  static double _smooth(double t) {
    t = t.clamp(0.0, 1.0);
    return t * t * (3 - 2 * t);
  }

  /// 0 faces the room, 1 hangs side on.
  static double aside(double u) => _smooth((u.abs() - .06) / .88);

  double place(double u) =>
      sp * u +
      (open - sp) * (u.abs() >= 1 ? u.sign : math.sin(u * math.pi / 2));

  double _cOf(int i, double x) {
    var lo = -40.0, hi = n + 40.0;
    for (var k = 0; k < 30; k++) {
      final mid = (lo + hi) / 2;
      if (place(i - mid) > x) {
        lo = mid;
      } else {
        hi = mid;
      }
    }
    return (lo + hi) / 2;
  }

  double home(Hanger it) {
    var x = place(it.i - c);
    if (_push != 0 && (it.i - _pushAt) * _push >= 0) {
      x += _push * math.exp(-.3 * (it.i - _pushAt).abs());
    }
    return x;
  }

  double facing(Hanger it) => -(it.i - c).sign * yaw * aside(it.i - c);
  double scale(Hanger it) => 1 + (back - 1) * aside(it.i - c);

  /// Every piece where it hangs when nothing moves.
  void rest() {
    c = at.toDouble();
    vc = _push = 0;
    hand = null;
    for (final it in items) {
      it
        ..still()
        ..x = home(it)
        ..y = facing(it)
        ..yh = facing(it);
    }
  }

  void go(int i, [double speed = 0]) {
    at = i.clamp(0, n - 1);
    vc = speed;
  }

  void grab(Hanger it, double fx, double arm) {
    it.wt += 1.5 * ((fx - it.x) == 0 ? 1 : (fx - it.x).sign);
    hand = RailHand(it, fx, math.max(110, arm), c);
    vc = 0;
  }

  /// Lets go with [vx] points a second after [dx] points.
  void release(double vx, double dx) {
    final h = hand;
    if (h == null) return;
    hand = null;
    final speed = (-vx / (open * .62)).clamp(-24.0, 24.0);
    h.it.v = vx.clamp(-2600.0, 2600.0) * .5;
    go(
      (c + speed * .2 + (dx.abs() > 24 ? (-dx).sign * .3 : 0)).round(),
      speed,
    );
  }

  /// The doors open: a slow wave of air through the clothes, once.
  void breeze() {
    for (final it in items) {
      it.w += (.62 + .3 * math.sin(it.i * 1.7)) * (it.i < at ? -1 : 1) / it.mass;
    }
  }

  bool get quiet =>
      hand == null &&
      (at - c).abs() < .0015 &&
      vc.abs() < .01 &&
      items.every(
        (it) =>
            it.v.abs() < 3 &&
            it.a.abs() < .0022 &&
            it.w.abs() < .012 &&
            it.b.abs() < .003 &&
            it.t.abs() < .005 &&
            it.wt.abs() < .03 &&
            it.wy.abs() < .02 &&
            (facing(it) - it.yh).abs() < .004 &&
            (home(it) - it.x).abs() < .4,
      );

  void advance(double dt) {
    for (var left = math.min(dt, .05); left > 1e-5; left -= 1 / 240) {
      _step(math.min(left, 1 / 240));
    }
  }

  void _step(double h) {
    final held = hand;
    if (held != null) {
      _hold(held, h);
    } else {
      const k = 5.6;
      vc += ((at - c) * k * k - 2 * k * vc) * h;
      c += vc * h;
      _push *= math.exp(-9 * h);
    }
    for (final it in items) {
      if (held?.it == it) continue;
      // The further into the bunch, the later it follows.
      final far = (it.i - c).abs();
      final k = 230 / math.sqrt(it.mass) / (1 + far * .24);
      it.acc = k * (home(it) - it.x) - 1.55 * math.sqrt(k) * it.v;
      it.v += it.acc * h;
      it.x += it.v * h;
    }
    _knock();
    final length = gh * .42;
    for (final it in items) {
      final m = it.mass, w0 = 6 / math.pow(m, .36);
      double aa;
      if (held?.it == it) {
        // Held by the cloth: the angle is where the finger is.
        aa =
            420 *
                (math.asin(((held!.fx - it.x) / held.arm).clamp(-.62, .62)) -
                    it.a) -
            34 * it.w;
      } else {
        aa =
            -w0 * w0 * math.sin(it.a) -
            .42 * w0 * it.w -
            (it.acc / length) * math.cos(it.a);
        // The hook rubs on the rail: the last small swings die.
        aa -= (it.w * 40).clamp(-.6, .6);
      }
      it.w += aa * h;
      it.a = (it.a + it.w * h).clamp(-.95, .95);
      final wb = 10.5 / math.pow(m, .3);
      it.wb += (-wb * wb * it.b - .46 * wb * it.wb - .62 * aa) * h;
      it.b = (it.b + it.wb * h).clamp(-.8, .8);
      final wy = 8.8 / math.pow(m, .22);
      it.wy += (wy * wy * (facing(it) - it.y) - 1.16 * wy * it.wy) * h;
      it.y += it.wy * h;
      it.wyh += (78 * (it.y - it.yh) - 5.6 * it.wyh) * h;
      it.yh += it.wyh * h;
      // What the seam does, the tag answers later and wilder.
      final seam = it.acc + gh * .47 * aa;
      it.wt +=
          (-70 * math.sin(it.t) -
              2.6 * it.wt -
              (seam / 105) * math.cos(it.t) -
              (it.wt * 30).clamp(-1.4, 1.4)) *
          h;
      it.t += it.wt * h;
      if (it.t.abs() > 1.3) {
        it.t = it.t.clamp(-1.3, 1.3);
        it.wt *= -.3;
      }
    }
  }

  /// Two hangers meet: they trade speed by weight, and the cloth feels it.
  void _knock() {
    final length = gh * .42;
    for (var i = 0; i < n - 1; i++) {
      final p = items[i], q = items[i + 1];
      final front = 1 - math.min(aside(p.i - c), aside(q.i - c));
      final near = sp * .58 + (open * .7 - sp * .58) * front, gap = q.x - p.x;
      if (gap >= near) continue;
      // The one in the hand does not give way.
      final ip = hand?.it == p ? 0.0 : 1 / p.mass;
      final iq = hand?.it == q ? 0.0 : 1 / q.mass;
      final sum = ip + iq == 0 ? 1.0 : ip + iq, fix = (near - gap) * .5;
      p.x -= fix * ip / sum;
      q.x += fix * iq / sum;
      final speed = q.v - p.v;
      if (speed >= 0) continue;
      final hit = -1.38 * speed / sum;
      p.v -= hit * ip;
      q.v += hit * iq;
      if (speed < -30) {
        p.w += (hit * ip / length).clamp(-1.6, 1.6);
        q.w -= (hit * iq / length).clamp(-1.6, 1.6);
        p.wy -= .0012 * hit * ip;
        q.wy += .0012 * hit * iq;
      }
    }
  }

  /// The hook sticks to the brass until the pull is stronger, then slides a
  /// little behind the finger.
  void _hold(RailHand hand, double h) {
    final it = hand.it, pull = hand.fx - it.x - hand.off;
    if (pull.abs() > 9 + 5 * it.mass) hand.slides = true;
    final before = it.x, old = it.v;
    if (hand.slides) {
      hand
        ..px +=
            (hand.fx - hand.off - pull.clamp(-4.0, 4.0) - hand.px) *
            (1 - math.exp(-34 * h))
        ..off *= math.exp(-7 * h);
    }
    final lo = math.max(0, math.min(hand.c0, it.i - 1)).toDouble();
    final hi = math.min(n - 1, math.max(hand.c0, it.i + 1)).toDouble();
    c = _cOf(it.i, hand.px).clamp(lo, hi);
    final free = place(it.i - c), over = hand.px - free;
    // Against the others or the rail's end the bunch gives less and less.
    final soft = over.abs() < .5
        ? 0.0
        : over.sign * 74 * (1 - math.exp(-over.abs() / 170));
    _pushAt = it.i;
    _push = soft;
    it
      ..x = free + soft
      ..v += ((free + soft - before) / h - it.v) * .25
      ..acc = ((it.v - old) / h).clamp(-9000.0, 9000.0);
  }
}
