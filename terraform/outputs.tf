output "ansible_inventory" {
  value = local_file.inventory.filename
}

output "vm_plan" {
  value = local_file.vm_plan.filename
}
