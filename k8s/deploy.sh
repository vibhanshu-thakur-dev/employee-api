#!/bin/bash

# Employee API Kubernetes Deployment Script
# Usage: ./deploy.sh [environment] [action]
# Environment: staging|production
# Action: deploy|delete|status

set -e

ENVIRONMENT=${1:-staging}
ACTION=${2:-deploy}
NAMESPACE="employee-api"
PRODUCTION_NAMESPACE="employee-api"

if [ "$ENVIRONMENT" = "production" ]; then
    NAMESPACE="employee-api"
fi

if [ "$ENVIRONMENT" = "staging" ]; then
    NAMESPACE="employee-api-staging"
fi

echo "🚀 Employee API Deployment Script"
echo "Environment: $ENVIRONMENT"
echo "Action: $ACTION"
echo "Namespace: $NAMESPACE"

case $ACTION in
    "deploy")
        echo "📦 Deploying Employee API to $ENVIRONMENT..."
        
        # Create namespace if it doesn't exist
        kubectl create namespace $NAMESPACE --dry-run=client -o yaml | kubectl apply -f -
        
        # Apply secrets first (these should be created manually with actual values)
        echo "⚠️  Please ensure secrets are created in namespace $NAMESPACE"
        echo "   Use: kubectl create secret generic employee-api-secrets \\"
        echo "        --from-literal=MONGO_URI='your-mongo-uri' \\"
        echo "        -n $NAMESPACE"
        
        # Deploy using kustomize
        kubectl apply -k k8s/overlays/$ENVIRONMENT
        
        echo "✅ Deployment completed!"
        echo "📊 Checking deployment status..."
        kubectl get pods -n $NAMESPACE
        ;;
        
    "delete")
        echo "🗑️  Deleting Employee API from $ENVIRONMENT..."
        kubectl delete -k k8s/overlays/$ENVIRONMENT
        echo "✅ Deletion completed!"
        ;;
        
    "status")
        echo "📊 Employee API Status in $ENVIRONMENT:"
        echo ""
        echo "Pods:"
        kubectl get pods -n $NAMESPACE
        echo ""
        echo "Services:"
        kubectl get services -n $NAMESPACE
        echo ""
        echo "Ingress:"
        kubectl get ingress -n $NAMESPACE
        echo ""
        echo "HPA:"
        kubectl get hpa -n $NAMESPACE
        ;;
        
    "logs")
        echo "📋 Employee API Logs in $ENVIRONMENT:"
        kubectl logs -l app=employee-api -n $NAMESPACE --tail=100 -f
        ;;
        
    "port-forward")
        echo "🔗 Port forwarding Employee API..."
        kubectl port-forward -n $NAMESPACE service/employee-api-service 4000:80
        ;;
        
    *)
        echo "❌ Invalid action. Available actions: deploy, delete, status, logs, port-forward"
        exit 1
        ;;
esac
