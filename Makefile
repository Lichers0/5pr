.PHONY: install dev test lint typecheck build

install:
	bundle install
	npm install

dev:
	bin/dev

test:
	bundle exec rails test

lint:
	bundle exec rubocop

typecheck:
	npm run check

build:
	bundle exec rails assets:precompile
