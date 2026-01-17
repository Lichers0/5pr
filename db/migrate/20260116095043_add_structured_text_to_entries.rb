class AddStructuredTextToEntries < ActiveRecord::Migration[8.1]
  def change
    add_column :entries, :structured_text, :json, default: []
  end
end
