ENV["RAILS_ENV"] ||= "test"
require_relative "../config/environment"
require "rails/test_help"
require "minitest/mock"

module ActiveSupport
  class TestCase
    # Run tests in parallel with specified workers
    parallelize(workers: :number_of_processors)

    # Setup all fixtures in test/fixtures/*.yml for all tests in alphabetical order.
    fixtures :all

    # Helper for stubbing LLM::Client methods
    def stub_llm_json_chat(response)
      Llm::Client.instance.stub :json_chat, response do
        yield
      end
    end

    def stub_llm_chat(response)
      Llm::Client.instance.stub :chat, response do
        yield
      end
    end
  end
end
