<template>
  <div class="row pagination-bar" v-if="total > 0">
    <div v-if="from_begin != null && to_begin != null" class="col-sm-12 col-md-5">
      <div class="dataTables_info" role="status" aria-live="polite">
        Showing {{ from_begin }} to {{ to_begin }} of {{ total }} entries
      </div>
    </div>

    <div class="col-sm-12 col-md-7 text-right">
      <div class="dataTables_paginate paging_simple_numbers">
        <ul class="pagination">
          <li class="page-item">
            <button
              type="button"
              @click="onClickFirstPage"
              :disabled="isInFirstPage || disabled"
              aria-label="Go to first page"
            >
              First
            </button>
          </li>

          <li class="page-item">
            <button
              type="button"
              @click="onClickPreviousPage"
              :disabled="isInFirstPage || disabled"
              aria-label="Go to previous page"
            >
              Previous
            </button>
          </li>

          <li v-for="page in pages" :key="page.name" class="page-item">
            <button
              type="button"
              @click="onClickPage(page.name)"
              :disabled="page.isDisabled || disabled"
              :class="{ active: isPageActive(page.name) }"
              :aria-label="`Go to page number ${page.name}`"
            >
              {{ page.name }}
            </button>
          </li>

          <li class="page-item">
            <button
              type="button"
              @click="onClickNextPage"
              :disabled="isInLastPage || disabled"
              aria-label="Go to next page"
            >
              Next
            </button>
          </li>

          <li class="page-item">
            <button
              type="button"
              @click="onClickLastPage"
              :disabled="isInLastPage || disabled"
              aria-label="Go to last page"
            >
              Last
            </button>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  maxVisibleButtons?: number
  totalPages: number
  total: number
  perPage: number
  currentPage: number
  from_begin?: number | null
  to_begin?: number | null
  disabled?: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{ (e: 'pagechanged', page: number): void }>()

const maxVisibleButtons = computed(() => props.maxVisibleButtons ?? 3)

const startPage = computed(() => {
  if (props.currentPage === 1) return 1
  if (props.currentPage === props.totalPages) return Math.max(1, props.totalPages - maxVisibleButtons.value + 1)
  return Math.max(1, props.currentPage - 1)
})

const endPage = computed(() => {
  return Math.min(startPage.value + maxVisibleButtons.value - 1, props.totalPages)
})

const pages = computed(() => {
  const range: { name: number; isDisabled: boolean }[] = []
  for (let i = startPage.value; i <= endPage.value; i += 1) {
    range.push({ name: i, isDisabled: i === props.currentPage })
  }
  return range
})

const isInFirstPage = computed(() => props.currentPage === 1)
const isInLastPage = computed(() => props.currentPage === props.totalPages)

function onClickFirstPage() { emit('pagechanged', 1) }
function onClickPreviousPage() { emit('pagechanged', Math.max(1, props.currentPage - 1)) }
function onClickPage(page: number) { emit('pagechanged', page) }
function onClickNextPage() { emit('pagechanged', Math.min(props.totalPages, props.currentPage + 1)) }
function onClickLastPage() { emit('pagechanged', props.totalPages) }
function isPageActive(page: number) { return props.currentPage === page }
</script>

<style scoped>
.active { background-color: #313f96 !important; color: #ffffff !important; }
button {
  position: relative;
  display: block;
  padding: .5rem .75rem;
  margin-left: -1px;
  line-height: 1.25;
  color: #007bff;
  background-color: #fff;
  border: 1px solid #dee2e6;
}
.page-item:first-child button{
  margin-left: 0;
  border-top-left-radius: .25rem;
  border-bottom-left-radius: .25rem;
}
.page-item button:disabled {
  color: #6c757d;
  pointer-events: none;
  cursor: auto;
  background-color: #fff;
  border-color: #dee2e6;
}
.row { display: flex; align-items: center; }
.col-sm-12 { width: 100%; }
.col-md-5 { flex: 0 0 auto; width: 41.666667%; }
.col-md-7 { flex: 0 0 auto; width: 58.333333%; }
.text-right { text-align: right; }
.pagination { list-style: none; display: inline-flex; padding-left: 0; margin: 0; }
.pagination-bar { margin-top: 8px; }
.dataTables_info { font-size: 0.9rem; color: #374151; }
@media (max-width: 768px){ .col-md-5, .col-md-7 { width: 100%; } .text-right { text-align: left; margin-top: 8px; } }
</style>
