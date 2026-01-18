# frozen_string_literal: true

class CanonicalTerm < ApplicationRecord
  validates :canonical, presence: true
  validates :term, presence: true, uniqueness: { scope: :canonical }

  # Old method for backward compatibility (used in process/extraction)
  def self.normalize(word)
    find_by(term: word.downcase)&.canonical || word
  end

  # Expand a term to include all synonyms
  # Example: "обедать" -> ["обедать", "есть", "кушать", "ланч"]
  def self.expand(term)
    term_downcase = term.downcase

    # Find if this term is in the dictionary
    record = find_by(term: term_downcase)

    if record
      # Return all terms with the same canonical value
      where(canonical: record.canonical).pluck(:term)
    else
      # Check if term itself is a canonical value
      terms = where(canonical: term_downcase).pluck(:term)
      terms.any? ? terms : []
    end
  end
end
