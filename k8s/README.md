# Employee API Kubernetes Deployment

This directory contains all the necessary Kubernetes manifests and configurations to deploy the Employee API to a Kubernetes cluster.

## 📁 Directory Structure

```
k8s/
├── base/                          # Base Kubernetes manifests
│   ├── namespace.yaml             # Namespace and ServiceAccount
│   ├── configmap.yaml             # Environment configuration
│   ├── secret.yaml                # Sensitive data (templates)
│   ├── deployment.yaml            # Application deployment
│   ├── service.yaml               # Service definitions
│   ├── ingress.yaml               # Ingress configuration
│   ├── hpa.yaml                   # Horizontal Pod Autoscaler
│   ├── pdb.yaml                   # Pod Disruption Budget
│   ├── networkpolicy.yaml         # Network security policy
│   └── kustomization.yaml         # Kustomize base configuration
├── overlays/
│   ├── production/                # Production environment
│   │   ├── kustomization.yaml
│   │   ├── deployment-patch.yaml
│   │   ├── configmap-patch.yaml
│   │   └── ingress-patch.yaml
│   └── staging/                   # Staging environment
│       ├── kustomization.yaml
│       ├── deployment-patch.yaml
│       ├── configmap-patch.yaml
│       └── ingress-patch.yaml
├── deploy.sh                      # Deployment script
└── README.md                      # This file
```

## 🚀 Quick Start

### Prerequisites

1. **Kubernetes cluster** (v1.21+)
2. **kubectl** configured to access your cluster
3. **Docker image** built and pushed to a registry
4. **MongoDB** accessible from the cluster
5. **NGINX Ingress Controller** (for external access)
6. **cert-manager** (for SSL certificates)

### 1. Build and Push Docker Image

```bash
# Build the image
docker build -t your-registry.com/employee-api:v1.0.0 .

# Push to registry
docker push your-registry.com/employee-api:v1.0.0
```

### 2. Configure Secrets

Create the required secrets in your cluster:

```bash
# For production
kubectl create secret generic employee-api-secrets \
  --from-literal=MONGO_URI='mongodb://username:password@host:port/database' \
  -n employee-api

# For staging
kubectl create secret generic employee-api-secrets \
  --from-literal=MONGO_URI='mongodb://username:password@staging-host:port/database' \
  -n employee-api-staging
```

### 3. Deploy to Staging

```bash
# Deploy to staging
./deploy.sh staging deploy

# Check status
./deploy.sh staging status

# View logs
./deploy.sh staging logs
```

### 4. Deploy to Production

```bash
# Deploy to production
./deploy.sh production deploy

# Check status
./deploy.sh production status
```

## 🔧 Configuration

### Environment Variables

The application uses the following environment variables:

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `NODE_ENV` | Environment mode | `production` | Yes |
| `PORT` | Application port | `4000` | Yes |
| `MONGO_URI` | MongoDB connection string | - | Yes |
| `CORS_ORIGINS` | Allowed CORS origins | - | Yes |
| `LOG_LEVEL` | Logging level | `info` | No |

### Resource Limits

#### Production
- **CPU**: 500m request, 1000m limit
- **Memory**: 512Mi request, 1Gi limit
- **Replicas**: 5 (min), 10 (max with HPA)

#### Staging
- **CPU**: 250m request, 500m limit
- **Memory**: 256Mi request, 512Mi limit
- **Replicas**: 2 (fixed)

## 🌐 Ingress Configuration

The application is exposed via NGINX Ingress with the following features:

- **SSL/TLS termination** with Let's Encrypt certificates
- **Request size limit**: 10MB
- **Timeout**: 60 seconds

### Domains

- **Production**: `api.your-domain.com`
- **Staging**: `staging-api.your-domain.com`

## 📊 Monitoring and Observability

### Health Checks

- **Liveness Probe**: `/healthz` endpoint
- **Readiness Probe**: `/readiness` endpoint
- **Startup Probe**: `/healthz` endpoint

### Metrics

The application exposes Prometheus metrics at `/metrics` endpoint.

### Logging

- **Format**: JSON structured logs
- **Level**: Configurable via `LOG_LEVEL` environment variable
- **Storage**: EmptyDir volume for logs

## 🔒 Security

### Network Policy

The deployment includes a NetworkPolicy that:
- Restricts ingress traffic to necessary sources
- Allows egress to MongoDB, DNS, and external APIs
- Blocks unnecessary network access

### Pod Security

- **Non-root user**: Runs as user 1001
- **Read-only filesystem**: Where possible
- **Security contexts**: Properly configured

### Secrets Management

- **Sensitive data**: Stored in Kubernetes Secrets
- **Base64 encoding**: Automatic handling
- **Access control**: Namespace-scoped

## 🔄 Scaling

### Horizontal Pod Autoscaler (HPA)

- **CPU threshold**: 70% utilization
- **Memory threshold**: 80% utilization
- **Min replicas**: 3
- **Max replicas**: 10
- **Scale-up stabilization**: 60 seconds
- **Scale-down stabilization**: 300 seconds

### Pod Disruption Budget (PDB)

- **Minimum available**: 2 pods
- **Ensures availability**: During cluster maintenance

## 🛠️ Operations

### Deployment Commands

```bash
# Deploy to staging
./deploy.sh staging deploy

# Deploy to production
./deploy.sh production deploy

# Check status
./deploy.sh staging status
./deploy.sh production status

# View logs
./deploy.sh staging logs
./deploy.sh production logs

# Port forward for local testing
./deploy.sh staging port-forward

# Delete deployment
./deploy.sh staging delete
./deploy.sh production delete
```

### Manual Operations

```bash
# Scale deployment
kubectl scale deployment employee-api --replicas=5 -n employee-api

# Update image
kubectl set image deployment/employee-api employee-api=your-registry.com/employee-api:v1.1.0 -n employee-api

# Rollback deployment
kubectl rollout undo deployment/employee-api -n employee-api

# View deployment history
kubectl rollout history deployment/employee-api -n employee-api
```

### Troubleshooting

```bash
# Check pod status
kubectl get pods -n employee-api

# Describe pod for events
kubectl describe pod <pod-name> -n employee-api

# Check logs
kubectl logs <pod-name> -n employee-api

# Check service endpoints
kubectl get endpoints -n employee-api

# Check ingress status
kubectl describe ingress employee-api-ingress -n employee-api
```

## 🔄 CI/CD Integration

### GitHub Actions Example

```yaml
name: Deploy to Kubernetes

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v2
    
    - name: Build and push Docker image
      run: |
        docker build -t ${{ secrets.REGISTRY }}/employee-api:${{ github.sha }} .
        docker push ${{ secrets.REGISTRY }}/employee-api:${{ github.sha }}
    
    - name: Deploy to staging
      run: |
        kubectl set image deployment/employee-api \
          employee-api=${{ secrets.REGISTRY }}/employee-api:${{ github.sha }} \
          -n employee-api-staging
    
    - name: Deploy to production
      if: github.ref == 'refs/heads/main'
      run: |
        kubectl set image deployment/employee-api \
          employee-api=${{ secrets.REGISTRY }}/employee-api:${{ github.sha }} \
          -n employee-api
```

## 📝 Customization

### Updating Configuration

1. **Edit ConfigMap**: Modify `k8s/base/configmap.yaml`
2. **Environment-specific**: Use patches in `overlays/`
3. **Apply changes**: `kubectl apply -k k8s/overlays/production`

### Adding New Environments

1. **Create overlay**: `k8s/overlays/new-environment/`
2. **Add patches**: Customize deployment, config, ingress
3. **Update script**: Add new environment to `deploy.sh`

## 🆘 Support

For issues or questions:
1. Check the troubleshooting section above
2. Review application logs
3. Check Kubernetes events
4. Verify network connectivity
5. Check resource limits and quotas
