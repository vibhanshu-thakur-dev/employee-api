# Employee API Deployment Guide

This guide covers deploying the Employee API to Kubernetes using multiple deployment methods.

## 📋 Prerequisites

### Required Tools
- **Docker** - For building container images
- **kubectl** - Kubernetes command-line tool
- **kustomize** - For Kustomize-based deployments
- **helm** - For Helm-based deployments (optional)

### Required Infrastructure
- **Kubernetes cluster** (v1.21+)
- **Container registry** (Docker Hub, AWS ECR, GCR, etc.)
- **MongoDB** (Atlas, self-hosted, or managed service)
- **NGINX Ingress Controller**
- **cert-manager** (for SSL certificates)

### Required Permissions
- Cluster admin or namespace admin access
- Push access to container registry
- Network access to MongoDB

## 🐳 Docker Image Setup

### 1. Build the Image

```bash
# Build for production
docker build -t your-registry.com/employee-api:v1.0.0 .

# Build with specific platform (for multi-arch)
docker buildx build --platform linux/amd64,linux/arm64 \
  -t your-registry.com/employee-api:v1.0.0 \
  --push .
```

### 2. Push to Registry

```bash
# Login to registry
docker login your-registry.com

# Push image
docker push your-registry.com/employee-api:v1.0.0

# Tag as latest
docker tag your-registry.com/employee-api:v1.0.0 your-registry.com/employee-api:latest
docker push your-registry.com/employee-api:latest
```

## 🔐 Secrets Configuration

### 1. Create MongoDB Connection String

```bash
# Example MongoDB URI
MONGO_URI="mongodb://username:password@cluster.mongodb.net/employee_api?retryWrites=true&w=majority"
```

### 2. Create Kubernetes Secrets

```bash
# Production secrets
kubectl create secret generic employee-api-secrets \
  --from-literal=MONGO_URI="$MONGO_URI" \
  -n employee-api

# Staging secrets
kubectl create secret generic employee-api-secrets \
  --from-literal=MONGO_URI="$STAGING_MONGO_URI" \
  -n employee-api-staging
```

## 🚀 Deployment Methods

### Method 1: Kustomize Deployment (Recommended)

#### Deploy to Staging

```bash
# Update image tag in staging overlay
sed -i 's/newTag: .*/newTag: v1.0.0/' k8s/overlays/staging/kustomization.yaml

# Deploy
./k8s/deploy.sh staging deploy

# Verify deployment
./k8s/deploy.sh staging status
```

#### Deploy to Production

```bash
# Update image tag in production overlay
sed -i 's/newTag: .*/newTag: v1.0.0/' k8s/overlays/production/kustomization.yaml

# Deploy
./k8s/deploy.sh production deploy

# Verify deployment
./k8s/deploy.sh production status
```

### Method 2: Helm Deployment

#### Install Helm Chart

```bash
# Add custom repository (if using one)
helm repo add employee-api ./helm/employee-api

# Update values for your environment
cat > values-production.yaml << EOF
image:
  repository: your-registry.com/employee-api
  tag: v1.0.0

env:
  NODE_ENV: "production"
  CORS_ORIGINS: "https://app.your-domain.com"

ingress:
  enabled: true
  hosts:
    - host: api.your-domain.com
      paths:
        - path: /
          pathType: Prefix
  tls:
    - secretName: employee-api-tls
      hosts:
        - api.your-domain.com

resources:
  limits:
    cpu: 500m
    memory: 512Mi
  requests:
    cpu: 250m
    memory: 256Mi

replicaCount: 3
EOF

# Deploy with Helm
helm install employee-api ./helm/employee-api \
  -f values-production.yaml \
  -n employee-api \
  --create-namespace
```

### Method 3: Manual kubectl Deployment

```bash
# Apply base configuration
kubectl apply -k k8s/base

# Update image in deployment
kubectl set image deployment/employee-api \
  employee-api=your-registry.com/employee-api:v1.0.0 \
  -n employee-api

# Wait for rollout
kubectl rollout status deployment/employee-api -n employee-api
```

## 🌐 DNS and Ingress Setup

### 1. Configure DNS

Point your domains to your cluster's ingress controller:

```bash
# Get ingress controller external IP
kubectl get service -n ingress-nginx

# Configure DNS A records
# api.your-domain.com -> <EXTERNAL-IP>
# staging-api.your-domain.com -> <EXTERNAL-IP>
```

### 2. SSL Certificate

The ingress is configured to automatically request SSL certificates via cert-manager:

```bash
# Check certificate status
kubectl get certificates -n employee-api

# Check cert-manager logs if issues
kubectl logs -n cert-manager deployment/cert-manager
```

## 📊 Monitoring and Observability

### 1. Health Checks

```bash
# Check application health
curl https://api.your-domain.com/healthz

# Check readiness
curl https://api.your-domain.com/readiness
```

### 2. View Logs

```bash
# Application logs
kubectl logs -l app=employee-api -n employee-api --tail=100 -f

# Specific pod logs
kubectl logs deployment/employee-api -n employee-api
```

### 3. Monitor Resources

```bash
# Check pod resource usage
kubectl top pods -n employee-api

# Check HPA status
kubectl get hpa -n employee-api

# Check deployment status
kubectl get deployment -n employee-api
```

## 🔄 CI/CD Integration

### GitHub Actions Workflow

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy Employee API

on:
  push:
    branches: [main, staging]
  pull_request:
    branches: [main]

env:
  REGISTRY: ghcr.io
  IMAGE_NAME: ${{ github.repository }}

jobs:
  build:
    runs-on: ubuntu-latest
    outputs:
      image: ${{ steps.image.outputs.image }}
    steps:
    - uses: actions/checkout@v3
    
    - name: Set up Docker Buildx
      uses: docker/setup-buildx-action@v2
    
    - name: Log in to Container Registry
      uses: docker/login-action@v2
      with:
        registry: ${{ env.REGISTRY }}
        username: ${{ github.actor }}
        password: ${{ secrets.GITHUB_TOKEN }}
    
    - name: Extract metadata
      id: meta
      uses: docker/metadata-action@v4
      with:
        images: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}
        tags: |
          type=ref,event=branch
          type=ref,event=pr
          type=sha,prefix={{branch}}-
    
    - name: Build and push Docker image
      uses: docker/build-push-action@v4
      with:
        context: .
        platforms: linux/amd64,linux/arm64
        push: true
        tags: ${{ steps.meta.outputs.tags }}
        labels: ${{ steps.meta.outputs.labels }}
        cache-from: type=gha
        cache-to: type=gha,mode=max
    
    - name: Output image
      id: image
      run: echo "image=${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}:${{ github.ref_name }}-${{ github.sha }}" >> $GITHUB_OUTPUT

  deploy-staging:
    needs: build
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/staging'
    environment: staging
    steps:
    - uses: actions/checkout@v3
    
    - name: Configure kubectl
      uses: azure/setup-kubectl@v3
      with:
        version: 'latest'
    
    - name: Set up kustomize
      uses: imranismail/setup-kustomize@v2
    
    - name: Deploy to staging
      run: |
        # Update image tag
        kustomize edit set image employee-api=${{ needs.build.outputs.image }}
        
        # Deploy
        kubectl apply -k k8s/overlays/staging
        
        # Wait for rollout
        kubectl rollout status deployment/employee-api -n employee-api-staging

  deploy-production:
    needs: build
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    environment: production
    steps:
    - uses: actions/checkout@v3
    
    - name: Configure kubectl
      uses: azure/setup-kubectl@v3
      with:
        version: 'latest'
    
    - name: Set up kustomize
      uses: imranismail/setup-kustomize@v2
    
    - name: Deploy to production
      run: |
        # Update image tag
        kustomize edit set image employee-api=${{ needs.build.outputs.image }}
        
        # Deploy
        kubectl apply -k k8s/overlays/production
        
        # Wait for rollout
        kubectl rollout status deployment/employee-api -n employee-api
```

### GitLab CI Pipeline

Create `.gitlab-ci.yml`:

```yaml
stages:
  - build
  - deploy-staging
  - deploy-production

variables:
  DOCKER_DRIVER: overlay2
  DOCKER_TLS_CERTDIR: "/certs"

build:
  stage: build
  image: docker:20.10.16
  services:
    - docker:20.10.16-dind
  before_script:
    - docker login -u $CI_REGISTRY_USER -p $CI_REGISTRY_PASSWORD $CI_REGISTRY
  script:
    - docker build -t $CI_REGISTRY_IMAGE:$CI_COMMIT_SHA .
    - docker build -t $CI_REGISTRY_IMAGE:latest .
    - docker push $CI_REGISTRY_IMAGE:$CI_COMMIT_SHA
    - docker push $CI_REGISTRY_IMAGE:latest
  only:
    - main
    - staging

deploy-staging:
  stage: deploy-staging
  image: bitnami/kubectl:latest
  script:
    - kubectl config use-context $KUBE_CONTEXT_STAGING
    - kubectl set image deployment/employee-api employee-api=$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA -n employee-api-staging
    - kubectl rollout status deployment/employee-api -n employee-api-staging
  only:
    - staging
  when: manual

deploy-production:
  stage: deploy-production
  image: bitnami/kubectl:latest
  script:
    - kubectl config use-context $KUBE_CONTEXT_PRODUCTION
    - kubectl set image deployment/employee-api employee-api=$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA -n employee-api
    - kubectl rollout status deployment/employee-api -n employee-api
  only:
    - main
  when: manual
```

## 🛠️ Troubleshooting

### Common Issues

#### 1. Pod Not Starting

```bash
# Check pod status
kubectl get pods -n employee-api

# Describe pod for events
kubectl describe pod <pod-name> -n employee-api

# Check logs
kubectl logs <pod-name> -n employee-api
```

#### 2. Database Connection Issues

```bash
# Verify secret exists
kubectl get secret employee-api-secrets -n employee-api

# Check secret content
kubectl get secret employee-api-secrets -n employee-api -o yaml

# Test database connectivity from pod
kubectl exec -it <pod-name> -n employee-api -- curl localhost:4000/readiness
```

#### 3. Ingress Not Working

```bash
# Check ingress status
kubectl get ingress -n employee-api

# Check ingress controller
kubectl get pods -n ingress-nginx

# Check certificate status
kubectl get certificates -n employee-api

# Test internal service
kubectl port-forward service/employee-api-service 8080:80 -n employee-api
curl localhost:8080/healthz
```

#### 4. Resource Issues

```bash
# Check resource usage
kubectl top pods -n employee-api

# Check node resources
kubectl top nodes

# Check resource quotas
kubectl describe quota -n employee-api
```

### Performance Tuning

#### 1. Resource Optimization

```bash
# Monitor resource usage
kubectl top pods -n employee-api --containers

# Adjust resource limits based on usage
kubectl patch deployment employee-api -n employee-api -p '{"spec":{"template":{"spec":{"containers":[{"name":"employee-api","resources":{"limits":{"cpu":"1000m","memory":"1Gi"},"requests":{"cpu":"500m","memory":"512Mi"}}}]}}}}'
```

#### 2. Scaling

```bash
# Manual scaling
kubectl scale deployment employee-api --replicas=5 -n employee-api

# Check HPA metrics
kubectl get hpa -n employee-api

# View HPA events
kubectl describe hpa employee-api-hpa -n employee-api
```

## 🔒 Security Best Practices

### 1. Network Security

- Use NetworkPolicy to restrict pod communication
- Enable TLS for all external communications
- Use secrets for sensitive data

### 2. Pod Security

- Run containers as non-root user
- Use read-only root filesystem where possible
- Enable security contexts

### 3. Image Security

- Use minimal base images (Alpine)
- Scan images for vulnerabilities
- Keep base images updated

## 📈 Monitoring and Alerting

### 1. Prometheus Metrics

The application exposes metrics at `/metrics` endpoint.

### 2. Log Aggregation

Configure log aggregation with:
- **ELK Stack** (Elasticsearch, Logstash, Kibana)
- **Fluentd** + **Elasticsearch**
- **Promtail** + **Loki**

### 3. Alerting

Set up alerts for:
- High CPU/Memory usage
- Pod restart frequency
- Application errors
- Database connectivity issues

## 📞 Support

For deployment issues:

1. Check the troubleshooting section
2. Review application logs
3. Verify configuration
4. Check cluster resources
5. Contact the DevOps team

---

**Next Steps:**
- [ ] Set up monitoring and alerting
- [ ] Configure log aggregation
- [ ] Implement backup strategies
- [ ] Set up disaster recovery procedures
