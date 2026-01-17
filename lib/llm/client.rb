# frozen_string_literal: true

module Llm
  # Base client for OpenAI API interactions
  class Client
    DEFAULT_MODEL = "gpt-4o-mini"

    class << self
      def instance
        @instance ||= new
      end

      delegate :chat, :json_chat, to: :instance
    end

    def initialize
      @client = OpenAI::Client.new(access_token: api_key)
    end

    # Send a chat completion request
    # @param messages [Array<Hash>] Array of message hashes with :role and :content
    # @param model [String] Model to use
    # @param options [Hash] Additional options (temperature, max_tokens, etc.)
    # @return [String] The assistant's response content
    def chat(messages, model: DEFAULT_MODEL, **options)
      response = @client.chat(
        parameters: {
          model: model,
          messages: messages,
          **options
        }
      )

      response.dig("choices", 0, "message", "content")
    end

    # Send a chat completion request expecting JSON response
    # @param messages [Array<Hash>] Array of message hashes
    # @param model [String] Model to use
    # @param options [Hash] Additional options
    # @return [Hash] Parsed JSON response
    def json_chat(messages, model: DEFAULT_MODEL, **options)
      content = chat(
        messages,
        model: model,
        response_format: { type: "json_object" },
        **options
      )

      JSON.parse(content)
    rescue JSON::ParserError => e
      Rails.logger.error("[Llm::Client] Failed to parse JSON response: #{e.message}")
      {}
    end

    private

    def api_key
      Rails.application.credentials.dig(:openai, :api_key) || ENV.fetch("OPENAI_API_KEY", nil)
    end
  end
end
