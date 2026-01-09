Architecting a Highly Available Stateful Platform on Kubernetes
Overview

This project demonstrates the design and deployment of a production-grade, highly available platform on Kubernetes.
It consists of a stateless web application and a replicated PostgreSQL database cluster designed to remain operational during node failures and rolling updates.

For application logic verification, a docker-compose.yml file is provided to validate database connectivity, schema initialization, and API behavior before Kubernetes deployment.

Architecture Diagram
                   External Traffic
                          |
                    NodePort Service
                          |
        ------------------------------------------------
        |              Web Application                |
        | Deployment (3 replicas, Anti-Affinity)      |
        |                                             |
        | webapp-pod-1  webapp-pod-2  webapp-pod-3    |
        |   (node1)       (node2)       (node3)       |
        ------------------------------------------------
                          |
                  Internal Cluster Network
                          |
              Headless Service (PostgreSQL)
                          |
        ------------------------------------------------
        |        PostgreSQL StatefulSet (3 pods)      |
        |                                             |
        | postgres-0 (Primary)                        |
        | postgres-1 (Standby)                        |
        | postgres-2 (Standby)                        |
        |                                             |
        | Each pod has its own Persistent Volume      |
        ------------------------------------------------
                          |
                    Backup CronJob
                    (pg_dump daily)

Prerequisites

Docker Desktop

Minikube

kubectl

Project Structure
.
├── Dockerfile
├── docker-compose.yml
├── src/
├── k8s/
└── README.md


All Kubernetes resources are defined declaratively using YAML files inside the k8s/ directory.

Deployment Steps
Start Minikube (Multi-node)
minikube start --nodes=3 --driver=docker

Create Namespace
kubectl apply -f k8s/namespace/

Deploy Web Application
kubectl apply -f k8s/webapp/
kubectl apply -f k8s/services/
kubectl apply -f k8s/pdb/webapp-pdb.yaml

Deploy PostgreSQL Database
kubectl apply -f k8s/database/
kubectl apply -f k8s/pdb/postgres-pdb.yaml

Deploy Backup CronJob
kubectl apply -f k8s/backup/

Accessing the Application
minikube service webapp-service -n ha-platform

PostgreSQL Replication Design

PostgreSQL is deployed using a StatefulSet with three replicas.
A Headless Service provides stable DNS identities.
InitContainers determine whether a pod starts as a primary or joins as a standby using streaming replication.
This design follows production best practices inspired by Bitnami Helm charts.

Security

Database access is restricted using NetworkPolicies so that only web application pods can connect to PostgreSQL.

Resilience Testing
kubectl drain minikube-m02 --ignore-daemonsets
kubectl get pods -n ha-platform -o wide


Pods are automatically rescheduled and the application remains available with at least two replicas running.

kubectl uncordon minikube-m02


Evidence: Screenshots and logs were captured showing pod rescheduling and continued service availability after draining a worker node.

Verification Commands
kubectl get pods -n ha-platform
kubectl get pvc -n ha-platform
kubectl get pdb -n ha-platform
kubectl get cronjob -n ha-platform
kubectl get svc -n ha-platform

Core Requirements Checklist
Requirement	Status
Dedicated Namespace	Completed
Declarative Kubernetes YAML	Completed
Web Application (3 replicas)	Completed
Pod Anti-Affinity	Completed
Liveness & Readiness Probes	Completed
PostgreSQL StatefulSet (3 replicas)	Completed
Persistent Volumes	Completed
Headless and External Services	Completed
PodDisruptionBudgets	Completed
Rolling Update Strategy	Completed
Backup CronJob	Completed
Node Failure Resilience	Completed
Conclusion

This project demonstrates a highly available Kubernetes architecture using best practices for reliability, scalability, and data protection.
The platform remains operational during node failures and supports production-grade deployment standards.