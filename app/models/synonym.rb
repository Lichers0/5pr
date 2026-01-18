# frozen_string_literal: true

class Synonym < ApplicationRecord
  validates :group_name, presence: true
  validates :word, presence: true, uniqueness: { scope: :group_name }

  # Expand a term to include all synonyms from the same group
  # Example: "питание" -> ["обед", "ужин", "завтрак", "ланч", ...]
  def self.expand(term)
    term_downcase = term.downcase

    # Find if this term is in the dictionary
    record = find_by(word: term_downcase)

    if record
      # Return all words from the same group
      where(group_name: record.group_name).pluck(:word)
    else
      # Check if term itself is a group name
      words = where(group_name: term_downcase).pluck(:word)
      words.any? ? words : []
    end
  end
end
