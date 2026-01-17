# frozen_string_literal: true

# Clear existing entries
Entry.destroy_all

puts "Creating test entries for all date presets..."

now = Time.current

# Helper to create entry
def create_entry(title:, content:, tags:, sentiment:, created_at:)
  Entry.create!(
    title: title,
    content: content,
    tags: tags,
    sentiment: sentiment,
    created_at: created_at,
    updated_at: created_at
  )
end

# TODAY (2 entries)
create_entry(
  title: "Утренняя пробежка",
  content: <<~TEXT.strip,
    Сегодня пробежал 5 км в парке. Погода была просто идеальная — лёгкий ветерок, солнце сквозь облака.

    Маршрут: дом → набережная → парк → обратно. Темп держал около 5:30 на километр, что для меня неплохо после перерыва.

    Заметки на будущее:
    - Нужны новые кроссовки, эти уже стёрлись
    - Попробовать бегать через день, а не когда получится
    - Добавить растяжку после пробежки

    В целом, отличное начало дня! Чувствую прилив энергии.
  TEXT
  tags: ["Спорт", "Здоровье"],
  sentiment: "positive",
  created_at: now - 2.hours
)

create_entry(
  title: "Созвон с командой",
  content: <<~TEXT.strip,
    Обсудили планы на спринт. Основные задачи:

    1. Рефакторинг модуля авторизации — это на Петю
    2. Новый дизайн карточек товаров — Маша берёт
    3. Оптимизация запросов к БД — моя задача

    Есть риски по срокам из-за интеграции с новым API партнёра. Решили выделить буферное время.

    Следующий созвон в пятницу, к тому времени нужно показать прогресс.
  TEXT
  tags: ["Работа"],
  sentiment: "neutral",
  created_at: now - 5.hours
)

# YESTERDAY (2 entries)
create_entry(
  title: "Ужин с друзьями",
  content: <<~TEXT.strip,
    Встретились в новом ресторане «Сад камней» на Покровке. Заведение модное, но кухня не впечатлила.

    Что заказывали:
    - Том ям — слишком острый даже для любителей
    - Роллы с лососем — рис переварен
    - Десерт чизкейк — вот он был отличный!

    Зато компания была прекрасная. Давно не виделись с Андреем, он рассказывал про своё путешествие в Японию. Очень вдохновляет!

    В следующий раз выберем место получше, но собраться всей компанией — это главное.
  TEXT
  tags: ["Друзья", "Еда"],
  sentiment: "positive",
  created_at: now - 1.day - 3.hours
)

create_entry(
  title: "Баг в продакшене",
  content: <<~TEXT.strip,
    Нашли критический баг вечером. Пользователи не могли оформить заказ — 500 ошибка на этапе оплаты.

    Причина: после деплоя новой версии сломалась интеграция с платёжным шлюзом. Не обновили API ключ в production secrets.

    Хронология:
    - 18:30 — первые жалобы в поддержку
    - 19:00 — локализовали проблему
    - 19:45 — откатили на предыдущую версию
    - 20:00 — пофиксили и задеплоили снова

    Выводы:
    1. Добавить smoke-тесты для критических путей
    2. Сделать чеклист перед деплоем
    3. Настроить алерты на 5xx ошибки
  TEXT
  tags: ["Работа", "Баги"],
  sentiment: "negative",
  created_at: now - 1.day - 8.hours
)

# THIS WEEK (3 entries) - 2-6 days ago
create_entry(
  title: "Новая книга",
  content: "Начал читать 'Думай медленно, решай быстро'. Интересные идеи о когнитивных искажениях.",
  tags: ["Книги", "Саморазвитие"],
  sentiment: "positive",
  created_at: now - 3.days
)

create_entry(
  title: "Поход в кино",
  content: "Посмотрел новый фильм. Ожидал большего, но в целом неплохо провёл время.",
  tags: ["Развлечения"],
  sentiment: "neutral",
  created_at: now - 4.days
)

create_entry(
  title: "Проблемы со сном",
  content: "Опять плохо спал. Надо меньше смотреть в телефон перед сном.",
  tags: ["Здоровье"],
  sentiment: "negative",
  created_at: now - 5.days
)

# LAST WEEK (2 entries) - 7-13 days ago
create_entry(
  title: "Завершил курс по TypeScript",
  content: "Наконец-то прошёл весь курс. Много нового узнал о дженериках и типизации.",
  tags: ["Обучение", "Программирование"],
  sentiment: "positive",
  created_at: now - 9.days
)

create_entry(
  title: "Дождливый день",
  content: "Весь день шёл дождь. Работал из дома, много успел сделать в тишине.",
  tags: ["Работа"],
  sentiment: "neutral",
  created_at: now - 11.days
)

# THIS MONTH (2 entries) - 14-30 days ago
create_entry(
  title: "Первый день на новом проекте",
  content: "Начал работать над MindStream. Интересная задача, много чего нужно изучить.",
  tags: ["Работа", "Проекты"],
  sentiment: "positive",
  created_at: now - 18.days
)

create_entry(
  title: "Поломалась стиральная машина",
  content: "Машинка перестала работать. Вызвал мастера, оказалось — сгорел насос. Дорогой ремонт.",
  tags: ["Быт"],
  sentiment: "negative",
  created_at: now - 22.days
)

# LAST MONTH (2 entries) - 31-60 days ago
create_entry(
  title: "День рождения мамы",
  content: "Собрались всей семьёй. Подарили маме поездку в санаторий. Она была очень рада.",
  tags: ["Семья", "Праздники"],
  sentiment: "positive",
  created_at: now - 35.days
)

create_entry(
  title: "Сложный разговор с начальником",
  content: "Обсуждали повышение. Пока не получилось, но есть план на следующий квартал.",
  tags: ["Работа", "Карьера"],
  sentiment: "neutral",
  created_at: now - 45.days
)

# THIS YEAR (2 entries) - 61-365 days ago
create_entry(
  title: "Новогодние цели",
  content: "Записал цели на год: выучить Rust, пробежать полумарафон, путешествовать больше.",
  tags: ["Планирование", "Цели"],
  sentiment: "positive",
  created_at: now - 90.days
)

create_entry(
  title: "Переехал в новую квартиру",
  content: "Наконец-то закончил переезд. Новое место ближе к работе, но меньше по площади.",
  tags: ["Быт", "Жизнь"],
  sentiment: "neutral",
  created_at: now - 150.days
)

# EARLIER (2 entries) - more than 1 year ago
create_entry(
  title: "Первый день в компании",
  content: "Вышел на новую работу. Волнуюсь, но команда кажется дружелюбной.",
  tags: ["Работа", "Карьера"],
  sentiment: "positive",
  created_at: now - 400.days
)

create_entry(
  title: "Закончил университет",
  content: "Получил диплом! Столько лет учёбы позади. Впереди — реальная жизнь.",
  tags: ["Образование", "Достижения"],
  sentiment: "positive",
  created_at: now - 500.days
)

puts "Created #{Entry.count} test entries:"
Entry.ordered.each do |entry|
  puts "  - #{entry.title} (#{entry.created_at.strftime('%Y-%m-%d %H:%M')})"
end
