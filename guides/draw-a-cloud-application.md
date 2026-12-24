# Draw a cloud application

This guide draws a web application on AWS: its network, what runs in it, and how a request gets in. The same steps work for Azure and Google Cloud, which have types of their own: `azure-…` and `gcp-…`. The [complete diagram](#the-complete-diagram) is at the end.

You need to know how to write [nodes](/learn/what-is-in-a-diagram#node) and [links](/learn/what-is-in-a-diagram#link). If you don't yet, read [Syntax](/syntax/) first.

## 1. Nest the network

A cloud network is a set of boxes in boxes, and so is a [platform](/learn/what-is-in-a-diagram#platform). Write the region, then the VPC in it, then the subnets in that:

```mariner
aws-region region "eu-west-2" {
  aws-vpc vpc "VPC 10.0.0.0/16" {
    aws-subnet public "Public 10.0.1.0/24" {
      aws-load-balancer alb "ALB"
    }
    aws-subnet private "Private 10.0.2.0/24" [below: public, gap: 10] {
      aws-fargate app "App"
    }
  }
}
```

| | AWS | Azure | Google Cloud |
| --- | --- | --- | --- |
| Account | `aws-account` | `azure-subscription` | `gcp-project` |
| Group | `aws-region` | `azure-resource-group` | |
| Network | `aws-vpc` | `azure-vnet` | `gcp-vpc` |
| Subnet | `aws-subnet` | `azure-subnet` | `gcp-subnet` |

Put a service inside the network only if it really is there. S3, SQS and CloudFront are outside the VPC, and drawing them outside shows which traffic leaves it.

## 2. Say what is spread over two zones

An application that runs in two availability zones has two of nearly everything. Draw both if the diagram is about what happens when one fails. If it isn't, draw one of each, and say so in the label:

```mariner
aws-subnet private "Private subnets" {
  aws-fargate app "**App**\n2 zones, 2 to 10 tasks"
  aws-aurora db "**Aurora**\n2 zones, 1 writer" [right-of: app, gap: 14]
}
```

## 3. Draw the way in

Start from the user, and draw each hop up to the data. Then add what the application calls. Leave the permissions out, or put them in a second diagram: a line for every IAM role hides the rest.

## The complete diagram

```mariner height=640px
%% A web application on AWS.
client users "Users"
aws-route-53 dns "DNS" [right-of: users, gap: 14]
aws-cloudfront cdn "CloudFront" [below: users, gap: 12]
aws-s3 assets "Static files" [right-of: cdn, gap: 14]

aws-region region "eu-west-2" [below: cdn, gap: 12] {
  aws-vpc vpc "VPC 10.0.0.0/16" {
    aws-subnet public "Public subnets" {
      aws-load-balancer alb "Load balancer"
      aws-nat-gateway nat "NAT gateway" [right-of: alb, gap: 10]
    }
    aws-subnet private "Private subnets" [below: public, gap: 12] {
      aws-fargate web "**Web**\n2 to 10 tasks"
      aws-fargate worker "Worker" [right-of: web, gap: 10]
    }
    aws-subnet isolated "Data subnets" [below: private, gap: 12] {
      aws-aurora db "Aurora"
      aws-elasticache cache "ElastiCache" [right-of: db, gap: 10]
    }
  }
  aws-sqs jobs "Jobs" [right-of: vpc, gap: 14]
  aws-secrets-manager secrets "Secrets" [below: jobs, gap: 12]
}

%% The way in
users -.-> dns : looks up [id: lookup]
users ==> cdn : HTTPS [id: users-cdn]
cdn --> assets : /static [id: cdn-assets]
cdn --> alb : everything else [id: cdn-alb]
alb --> web : HTTP :8080 [id: alb-web]

%% Data
web --> db : SQL :5432 [id: web-db]
web --> cache : sessions [id: web-cache]
worker --> db : SQL :5432 [id: worker-db]

%% In the background
web -.-> jobs : puts a job [id: web-jobs, color: orange]
jobs -.-> worker : takes a job [id: jobs-worker, color: orange]
web --> secrets : at start [id: web-secrets]
```

## Next steps

- **Start from your infrastructure code.** [Mariner importer](https://ioroot.github.io/mariner-importer/) makes a diagram from Terraform, which you can then tidy.
- **Start from a template.** The playground's [Library](/guides/use-the-playground#the-library) has a finished web application for AWS, Azure and Google Cloud.
- **Draw more than one region or account.** See [Draw a large infrastructure](/guides/draw-a-large-infrastructure).
