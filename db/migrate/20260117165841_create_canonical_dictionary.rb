# frozen_string_literal: true

class CreateCanonicalDictionary < ActiveRecord::Migration[8.1]
  def change
    create_table :canonical_terms do |t|
      t.string :canonical, null: false
      t.string :term, null: false
      t.timestamps
    end

    add_index :canonical_terms, :term
    add_index :canonical_terms, [:canonical, :term], unique: true
  end
end
