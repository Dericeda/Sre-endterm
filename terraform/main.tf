terraform {
  required_version = ">= 1.5.0"
  required_providers {
    local = {
      source  = "hashicorp/local"
      version = "~> 2.5"
    }
  }
}

provider "local" {}

resource "local_file" "inventory" {
  filename = "${path.module}/../ansible/inventory.ini"
  content  = <<-EOT
  [sre_nodes]
  sre-node-1 ansible_host=192.168.56.11 ansible_user=ubuntu
  sre-node-2 ansible_host=192.168.56.12 ansible_user=ubuntu

  [swarm_managers]
  sre-node-1

  [swarm_workers]
  sre-node-2
  EOT
}

resource "local_file" "vm_plan" {
  filename = "${path.module}/vm-plan.txt"
  content  = <<-EOT
  Project: ${var.project_name}
  VM count: ${var.vm_count}
  CPU per VM: ${var.vm_cpu}
  Memory per VM: ${var.vm_memory} MB

  This provider-neutral plan documents the target infrastructure for the SRE project.
  In a cloud account, replace local_file with aws_instance, azurerm_linux_virtual_machine,
  google_compute_instance, or a Proxmox provider while keeping the same variables.
  EOT
}
