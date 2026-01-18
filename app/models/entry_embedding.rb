# frozen_string_literal: true

class EntryEmbedding < ApplicationRecord
  belongs_to :entry

  has_neighbors :embedding

  validates :embedding, presence: true
  validates :entry_id, uniqueness: true
end
