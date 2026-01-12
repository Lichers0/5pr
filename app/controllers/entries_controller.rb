# frozen_string_literal: true

class EntriesController < ApplicationController
  def show
    render inertia: 'entries/show', props: {
      id: params[:id]
    }
  end
end
