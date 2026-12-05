insert into
    projects (
        slug,
        title,
        summary,
        category,
        featured,
        published,
        sort_order,
        body,
        outcomes
    )
values
    (
        'youth-health-education',
        'Youth Health Education',
        'Making accurate, practical health information accessible and engaging for young people.',
        'Health',
        true,
        true,
        1,
        'Draft: describe the problem, what was built, who it reached and what changed.',
        '[]'
    ),
    (
        'mental-health',
        'Mental Health',
        'Creating safe spaces and conversations around mental wellbeing among young people.',
        'Health',
        true,
        true,
        2,
        'Draft: describe the problem, what was built, who it reached and what changed.',
        '[]'
    ),
    (
        'menstrual-health',
        'Menstrual Health',
        'Breaking silence and stigma around menstrual health through education and support.',
        'Health',
        true,
        true,
        3,
        'Draft: describe the problem, what was built, who it reached and what changed.',
        '[]'
    ),
    (
        'school-retention',
        'School Retention',
        'Keeping young people in school through community-led support and advocacy.',
        'Education',
        false,
        true,
        4,
        'Draft: describe the problem, what was built, who it reached and what changed.',
        '[]'
    ),
    (
        'community-health',
        'Community Health',
        'Bringing health awareness and practical solutions directly into communities.',
        'Community',
        false,
        true,
        5,
        'Draft: describe the problem, what was built, who it reached and what changed.',
        '[]'
    ),
    (
        'youth-led-changemaking',
        'Youth-Led Changemaking',
        'Equipping young people to design and lead change in their own communities.',
        'Leadership',
        false,
        true,
        6,
        'Draft: describe the problem, what was built, who it reached and what changed.',
        '[]'
    ) on conflict (slug) do nothing;