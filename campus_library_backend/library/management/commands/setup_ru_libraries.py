from django.core.management.base import BaseCommand
from library.models import Library


class Command(BaseCommand):
    help = 'Rajshahi University এর সব departments + central library setup করো'

    # ── RU এর ৫৯টি Department ──────────────────────────────
    DEPARTMENTS = [
        # Faculty of Arts
        ('Bengali',                          'Faculty of Arts'),
        ('English',                          'Faculty of Arts'),
        ('Arabic',                           'Faculty of Arts'),
        ('Islamic Studies',                  'Faculty of Arts'),
        ('Islamic History and Culture',      'Faculty of Arts'),
        ('History',                          'Faculty of Arts'),
        ('Philosophy',                       'Faculty of Arts'),
        ('Information Science and Library Management', 'Faculty of Arts'),
        ('Music',                            'Faculty of Arts'),
        ('Theatre',                          'Faculty of Arts'),
        ('Fine Arts',                        'Faculty of Arts'),

        # Faculty of Science
        ('Mathematics',                      'Faculty of Science'),
        ('Statistics',                       'Faculty of Science'),
        ('Physics',                          'Faculty of Science'),
        ('Chemistry',                        'Faculty of Science'),
        ('Biochemistry and Molecular Biology', 'Faculty of Science'),
        ('Applied Chemistry and Chemical Engineering', 'Faculty of Science'),
        ('Applied Mathematics',              'Faculty of Science'),

        # Faculty of Business Studies
        ('Accounting and Information Systems', 'Faculty of Business Studies'),
        ('Management Studies',               'Faculty of Business Studies'),
        ('Marketing',                        'Faculty of Business Studies'),
        ('Finance',                          'Faculty of Business Studies'),
        ('Banking and Insurance',            'Faculty of Business Studies'),

        # Faculty of Social Science
        ('Economics',                        'Faculty of Social Science'),
        ('Political Science',                'Faculty of Social Science'),
        ('Sociology',                        'Faculty of Social Science'),
        ('Social Work',                      'Faculty of Social Science'),
        ('Public Administration',            'Faculty of Social Science'),
        ('Anthropology',                     'Faculty of Social Science'),
        ('International Relations',          'Faculty of Social Science'),
        ('Folklore',                         'Faculty of Social Science'),
        ('Mass Communication and Journalism','Faculty of Social Science'),

        # Faculty of Law
        ('Law',                              'Faculty of Law'),

        # Faculty of Education
        ('Education',                        'Faculty of Education'),
        ('Physical Education and Sports Science', 'Faculty of Education'),

        # Faculty of Engineering
        ('Computer Science and Engineering', 'Faculty of Engineering'),
        ('Electrical and Electronic Engineering', 'Faculty of Engineering'),
        ('Applied Electronics and Communication Engineering', 'Faculty of Engineering'),
        ('Materials Science and Engineering', 'Faculty of Engineering'),
        ('Industrial and Production Engineering', 'Faculty of Engineering'),

        # Faculty of Agriculture
        ('Agronomy and Agricultural Extension', 'Faculty of Agriculture'),
        ('Crop Science and Technology',      'Faculty of Agriculture'),
        ('Agricultural Economics',           'Faculty of Agriculture'),

        # Faculty of Life and Earth Science
        ('Geography and Environmental Studies', 'Faculty of Life and Earth Science'),
        ('Geology and Mining',               'Faculty of Life and Earth Science'),
        ('Botany',                           'Faculty of Life and Earth Science'),
        ('Zoology',                          'Faculty of Life and Earth Science'),
        ('Psychology',                       'Faculty of Life and Earth Science'),
        ('Pharmacy',                         'Faculty of Life and Earth Science'),
        ('Genetic Engineering and Biotechnology', 'Faculty of Life and Earth Science'),
        ('Population Science and Human Resource Development', 'Faculty of Life and Earth Science'),

        # Faculty of Medical Science
        ('Dentistry',                        'Faculty of Medical Science'),

        # Faculty of Veterinary and Animal Science
        ('Veterinary and Animal Science',    'Faculty of Veterinary and Animal Science'),

        # Institute
        ('Institute of Bangladesh Studies',  'Institute'),
        ('Institute of Education and Research', 'Institute'),
        ('Institute of Environmental Science', 'Institute'),
        ('Institute of Biological Sciences', 'Institute'),
        ('Business Administration (MBA)',    'Institute'),
    ]

    def handle(self, *args, **options):
        created = 0
        skipped = 0

        # ── Central Library — একটাই থাকবে ──────────────────
        central, c_created = Library.objects.get_or_create(
            name='Rajshahi University Central Library',
            type='central',
            defaults={
                'department': 'Central',
                'location':   'Administrative Building, RU Campus',
            }
        )
        if c_created:
            self.stdout.write(
                self.style.SUCCESS('✓ Created: Central Library')
            )
            created += 1
        else:
            self.stdout.write('→ Skipped: Central Library (already exists)')
            skipped += 1

        # ── ৫৯টি Department Seminar Library ─────────────────
        for dept_name, faculty in self.DEPARTMENTS:
            lib_name = f'{dept_name} Seminar Library'
            lib, lib_created = Library.objects.get_or_create(
                name=lib_name,
                type='seminar',
                defaults={
                    'department': dept_name,
                    'location':   f'{faculty}, RU Campus',
                }
            )
            if lib_created:
                self.stdout.write(
                    self.style.SUCCESS(f'✓ Created: {lib_name}')
                )
                created += 1
            else:
                self.stdout.write(f'→ Skipped: {lib_name} (exists)')
                skipped += 1

        # ── Summary ─────────────────────────────────────────
        self.stdout.write(
            self.style.SUCCESS(
                f'\n✅ Done! Created: {created}, Skipped: {skipped}'
                f'\nTotal libraries: {Library.objects.count()}'
            )
        )