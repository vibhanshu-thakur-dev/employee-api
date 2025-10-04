# Employee API Makefile

.PHONY: help install dev build start test test-watch lint lint-fix format clean seed docker-build docker-run docker-stop

# Default target
help: ## Show this help message
	@echo "Employee API - Available Commands:"
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

install: ## Install dependencies
	npm install

dev: ## Start development server
	npm run dev

build: ## Build for production
	npm run build

start: ## Start production server
	npm run start

test: ## Run tests
	npm run test

test-watch: ## Run tests in watch mode
	npm run test:watch

test-coverage: ## Run tests with coverage
	npm run test:coverage

lint: ## Run ESLint
	npm run lint

lint-fix: ## Fix ESLint issues
	npm run lint:fix

format: ## Format code with Prettier
	npm run format

clean: ## Clean build artifacts
	npm run clean
	rm -rf node_modules
	rm -rf dist
	rm -rf coverage

seed: ## Seed database with demo data
	npm run seed

docker-build: ## Build Docker image
	docker build -t employee-api .

docker-run: ## Run Docker container
	docker run -p 4000:4000 \
		-e MONGO_URI=mongodb://host.docker.internal:27017/employee_api \
		-e JWT_SECRET=your-secret-key \
		employee-api

docker-stop: ## Stop Docker container
	docker stop $$(docker ps -q --filter ancestor=employee-api)

docker-compose-up: ## Start all services with docker-compose
	docker-compose up -d

docker-compose-down: ## Stop all services
	docker-compose down

docker-compose-logs: ## View logs
	docker-compose logs -f employee-api

setup: install seed ## Complete setup (install + seed)
	@echo "Setup complete! Run 'make dev' to start development server."

ci: lint test ## Run CI pipeline (lint + test)
	@echo "CI pipeline completed successfully!"

# Development workflow
dev-setup: install seed ## Setup development environment
	@echo "Development environment ready!"
	@echo "Run 'make dev' to start the server"
	@echo "Visit http://localhost:4000/docs for API documentation"
