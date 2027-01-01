import 'json.dart';

/// 326 Invented pages of the fake team's admin: its figures, a list with
/// buttons for several lines, an entry and a page of settings.
Map<String, Json> fakeAdminPages() => {
  'overview/page': {
    'id': 'page',
    'label': 'Overview',
    'title': 'This month',
    'subtitle': 'Compared with the month before',
    'picks': [
      {
        'name': 'period',
        'label': 'Period',
        'value': '30',
        'options': [
          {'value': '7', 'label': '7 days'},
          {'value': '30', 'label': '30 days'},
          {'value': '90', 'label': '90 days'},
        ],
      },
    ],
    'sections': [
      {
        'title': null,
        'text': 'Two builds stopped. Run them again from the build queue.',
        'tone': 'warn',
      },
      {
        'title': 'Money',
        'tiles': [
          {
            'label': 'Paid',
            'value': r'$12,480',
            'change': '+18%',
            'tone': 'good',
            'detail': 'from 64 payments',
          },
          {
            'label': 'New clients',
            'value': '41',
            'change': '-6%',
            'tone': 'bad',
          },
          {'label': 'Apps running', 'value': '318'},
          {
            'label': 'Coupons used',
            'value': '27',
            'to': {'collection': 'coupons', 'as': 'list'},
          },
        ],
        'chart': {
          'kind': 'line',
          'labels': [for (var d = 1; d <= 30; d++) '$d Dec'],
          'series': [
            {
              'name': 'This month',
              'values': [
                for (var d = 1; d <= 30; d++) 240 + (d * 37) % 190 + d * 6,
              ],
            },
            {
              'name': 'Before',
              'values': [for (var d = 1; d <= 30; d++) 200 + (d * 53) % 160],
            },
          ],
        },
      },
      {
        'title': 'Plans',
        'chart': {
          'kind': 'share',
          'labels': ['Studio', 'Business', 'Start'],
          'series': [
            {
              'name': 'Clients',
              'values': [62, 28, 10],
            },
          ],
        },
      },
      {
        'title': 'Top countries',
        'chart': {
          'kind': 'bars',
          'labels': ['Egypt', 'Saudi Arabia', 'Türkiye'],
          'series': [
            {
              'name': 'Visitors',
              'values': [5210, 3120, 1480],
            },
          ],
        },
      },
      {
        'title': 'Pages',
        'table': {
          'columns': [
            {'label': 'Page'},
            {'label': 'Visits', 'number': true},
            {'label': 'Sign-ups', 'number': true},
            {'label': 'Rate', 'number': true},
          ],
          'rows': [
            {
              'cells': ['Home', '8,214', '121', '1.5%'],
            },
            {
              'cells': ['Pricing', '3,090', '88', '2.8%'],
              'tone': 'good',
            },
          ],
        },
      },
    ],
  },
  'coupons': {
    'label': 'Coupons',
    'page': 1,
    'total': 2,
    'total_pages': 1,
    'can_search': true,
    'add_label': 'Add a coupon',
    'filters': [
      {'value': 'on', 'label': 'On', 'count': 1},
      {'value': 'ended', 'label': 'Ended', 'count': 1},
    ],
    'head': [
      {
        'title': null,
        'tiles': [
          {'label': 'Used this month', 'value': '27'},
          {'label': 'Given away', 'value': r'$940'},
        ],
      },
    ],
    'bulk': [
      {'id': 'off', 'label': 'Turn off', 'tone': 'plain'},
      {
        'id': 'remove',
        'label': 'Delete',
        'tone': 'danger',
        'confirm': "They can't be brought back.",
      },
    ],
    'items': [
      {
        'id': 'c1',
        'title': 'WELCOME20',
        'subtitle': '20% off the first payment',
        'status': {'label': 'On', 'tone': 'good'},
        'meta': ['Used 14 times', 'until 31 Jan'],
      },
      {
        'id': 'c2',
        'title': 'SUMMER',
        'subtitle': '10% off',
        'status': {'label': 'Ended', 'tone': 'neutral'},
        'meta': ['Used 13 times'],
      },
    ],
  },
  'coupons/c1': {
    'id': 'c1',
    'label': 'Coupons',
    'title': 'WELCOME20',
    'status': {'label': 'On', 'tone': 'good'},
    'can_edit': true,
    'can_delete': true,
    'sections': [
      {
        'title': 'The coupon',
        'facts': [
          {'label': 'Discount', 'value': '20%'},
          {'label': 'Code', 'value': 'WELCOME20', 'kind': 'code'},
          {
            'label': 'Every use of it',
            'value': 'welcome20.csv',
            'kind': 'file',
            'file': 'uses',
          },
        ],
        'actions': [
          {
            'id': 'note',
            'label': 'Write a note',
            'fields': [
              {'name': 'note', 'type': 'long', 'label': 'Note'},
            ],
          },
        ],
      },
      {
        'title': 'Used by',
        'lines': [
          {
            'title': 'Nile Cars',
            'detail': '28 Dec',
            'amount': r'$24',
            'status': {'label': 'Paid', 'tone': 'good'},
          },
        ],
      },
    ],
    'actions': [
      {'id': 'off', 'label': 'Turn off'},
    ],
  },
  'contact?form': {
    'title': 'Contact',
    'single': true,
    'can_save': true,
    'head': [
      {
        'title': null,
        'text': 'Clients see these on the website and in their apps.',
        'tone': 'info',
      },
    ],
    'fields': [
      {'name': 'email', 'type': 'email', 'label': 'Email', 'required': true},
      {'name': 'key', 'type': 'secret', 'label': 'API key', 'hint': 'Saved'},
      {
        'name': 'file',
        'type': 'file',
        'label': 'Price list',
        'accept': ['.csv'],
      },
      {
        'name': 'plans',
        'type': 'many',
        'label': 'Plans',
        'options': [
          {'value': 'start', 'label': 'Start'},
          {'value': 'studio', 'label': 'Studio'},
        ],
      },
      {
        'name': 'coupon',
        'type': 'find',
        'label': 'Coupon',
        'from': {'collection': 'coupons', 'as': 'list'},
      },
    ],
    'values': {'email': 'hello@example.com', 'plans': '["studio"]'},
    'tools': [
      {'id': 'test', 'label': 'Send a test', 'with_form': true},
      {
        'id': 'reset',
        'label': 'Back to the start',
        'tone': 'danger',
        'confirm': 'What is saved here goes back to how it came.',
      },
    ],
  },
  'contact!test': {
    'message': 'The test was sent.',
    'shows': [
      {
        'title': 'What it said',
        'facts': [
          {'label': 'Answer', 'value': '250 OK', 'kind': 'code'},
        ],
      },
    ],
  },
};
