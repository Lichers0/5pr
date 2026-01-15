# frozen_string_literal: true

class EntriesController < ApplicationController
  def show
    render inertia: "entries/show", props: {
      id: params[:id]
    }
  end

  def create
    @entry = Entry.new(content: params[:content])

    if @entry.save
      redirect_to root_path
    else
      render json: { errors: @entry.errors.full_messages }, status: :unprocessable_entity
    end
  end
end
