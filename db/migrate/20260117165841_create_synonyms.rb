# frozen_string_literal: true

class CreateSynonyms < ActiveRecord::Migration[8.1]
  def change
    create_table :synonyms do |t|
      t.string :group_name, null: false
      t.string :word, null: false
      t.timestamps
    end

    add_index :synonyms, :word
    add_index :synonyms, [:group_name, :word], unique: true
  end
end
