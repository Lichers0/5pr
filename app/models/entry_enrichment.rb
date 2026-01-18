# frozen_string_literal: true

class EntryEnrichment < ApplicationRecord
  belongs_to :entry

  validates :entry_id, uniqueness: true
end
