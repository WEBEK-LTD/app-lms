import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp_business/core/api/content_models.dart';
import 'package:yallapp_business/features/content/content_draft.dart';

/// 327 A form says where what it changes stood when it was opened, so a
/// change somebody else saved since isn't written over.
void main() {
  test('the mark of a form and of a button goes back as it came', () {
    final form = ContentForm.fromJson(const {
      'title': 'Edit',
      'fields': <Object>[],
      'values': <String, Object>{},
      'rows': <String, Object>{},
      'pictures': <String, Object>{},
      'mark': '2027-01-01T10:00:00.000Z',
    });
    final draft = ContentDraft(form);
    expect(draft.input().toJson()['mark'], '2027-01-01T10:00:00.000Z');
    draft.dispose();

    final action = ContentAction.fromJson(const {
      'id': 'change',
      'label': 'Change',
      'tone': 'primary',
      'confirm': null,
      'fields': <Object>[],
      'values': <String, Object>{},
      'mark': 'm1',
    });
    expect(action.mark, 'm1');
  });

  test('without one nothing is sent for it', () {
    final draft = ContentDraft(const ContentForm());
    expect(draft.input().toJson().containsKey('mark'), isFalse);
    draft.dispose();
  });
}
