# frozen_string_literal: true

module Api
  class SearchController < ApplicationController
    skip_before_action :verify_authenticity_token

    def create
      result = Search::Orchestrator.new.search(
        query: params[:query],
        strategies: params[:strategies] || %w[enriched embeddings graph],
        limit: params[:limit] || 10,
        include_debug: params[:include_debug] != false,
        timezone: params[:timezone] || "UTC"
      )

      render json: result
    end
  end
end
