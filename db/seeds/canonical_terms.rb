# frozen_string_literal: true

CANONICAL_TERMS = {
  "питание" => %w[обед ужин завтрак кушать еда ланч перекус],
  "встреча" => %w[встретился встреча увиделся пересеклись созвон звонок разговор],
  "работа" => %w[проект задача рабочий офис коллега дедлайн],
  "здоровье" => %w[врач больница лекарство болезнь самочувствие],
  "покупки" => %w[купить магазин заказать покупка товар],
  "отдых" => %w[отпуск выходной релакс путешествие поездка]
}.freeze

CANONICAL_TERMS.each do |canonical, terms|
  terms.each do |term|
    CanonicalTerm.find_or_create_by!(canonical: canonical, term: term)
  end
end
