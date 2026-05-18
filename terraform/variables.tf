variable "project_name" {
  type    = string
  default = "sre-end-term"
}

variable "vm_count" {
  type    = number
  default = 2
}

variable "vm_cpu" {
  type    = number
  default = 2
}

variable "vm_memory" {
  type    = number
  default = 4096
}
