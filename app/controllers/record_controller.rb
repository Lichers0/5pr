# frozen_string_literal: true

class RecordController < ApplicationController
  def index
    render inertia: "record/index"
  end
end
