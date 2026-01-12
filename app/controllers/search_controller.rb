# frozen_string_literal: true

class SearchController < ApplicationController
  def index
    render inertia: 'search/index'
  end
end
