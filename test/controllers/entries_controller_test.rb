# frozen_string_literal: true

require "test_helper"

class EntriesControllerTest < ActionDispatch::IntegrationTest
  test "create entry with valid content" do
    assert_difference("Entry.count", 1) do
      post entries_path, params: { content: "Test voice note content" }
    end

    assert_redirected_to root_path
  end

  test "create entry with empty content returns error" do
    assert_no_difference("Entry.count") do
      post entries_path, params: { content: "" }
    end

    assert_response :unprocessable_entity
  end

  test "show entry" do
    entry = entries(:one)
    get entry_path(entry)
    assert_response :success
  end
end
