# frozen_string_literal: true

class StreamController < ApplicationController
  def index
    render inertia: "stream/index"
  end
end
