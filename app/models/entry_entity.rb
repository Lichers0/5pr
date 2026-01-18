# frozen_string_literal: true

class EntryEntity < ApplicationRecord
  belongs_to :entry

  validates :entity_type, presence: true
  validates :canonical, presence: true

  scope :topics, -> { where(entity_type: "topic") }
  scope :persons, -> { where(entity_type: "person") }
  scope :actions, -> { where(entity_type: "action") }
end
