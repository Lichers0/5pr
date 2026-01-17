class AddMetadataToEntries < ActiveRecord::Migration[8.1]
  def change
    add_column :entries, :title, :string
    add_column :entries, :tags, :json, default: []
    add_column :entries, :sentiment, :string, default: "neutral"
  end
end
