# HTML Template Creation Guide

## Quick Reference: HTML to Angular Template Syntax

### 1. Event Binding
```html
<!-- Vanilla JS -->
<button onclick="handleClick()">Click</button>

<!-- Angular -->
<button (click)="handleClick()">Click</button>
```

### 2. Conditional Rendering
```html
<!-- Vanilla JS -->
<div id="element" style="display: none;">Content</div>
<script>
  if (condition) {
    element.style.display = 'block';
  }
</script>

<!-- Angular -->
<div *ngIf="condition">Content</div>
```

### 3. List Rendering
```html
<!-- Vanilla JS -->
<div id="list"></div>
<script>
  list.innerHTML = items.map(item => `<div>${item.name}</div>`).join('');
</script>

<!-- Angular -->
<div *ngFor="let item of items">{{ item.name }}</div>
```

### 4. Two-Way Data Binding
```html
<!-- Vanilla JS -->
<input type="text" id="name" onchange="handleChange()">

<!-- Angular -->
<input type="text" [(ngModel)]="name">
```

### 5. Class Binding
```html
<!-- Vanilla JS -->
<div class="item" id="element"></div>
<script>
  if (isActive) {
    element.classList.add('active');
  }
</script>

<!-- Angular -->
<div class="item" [class.active]="isActive"></div>
```

### 6. Property Binding
```html
<!-- Vanilla JS -->
<button id="btn" disabled>Submit</button>
<script>
  if (isValid) {
    btn.disabled = false;
  }
</script>

<!-- Angular -->
<button [disabled]="!isValid">Submit</button>
```

### 7. Template Variables
```html
<!-- Vanilla JS -->
<input type="text" id="myInput">
<script>
  const input = document.getElementById('myInput');
</script>

<!-- Angular -->
<input type="text" #myInput>
<!-- Access in template: myInput.value -->
<!-- Access in component: @ViewChild('myInput') myInput: ElementRef -->
```

## Example: Converting a Simple Component

### Original HTML (talentscan-web-app)
```html
<div class="card">
  <div class="card-header">
    <h2>Candidates</h2>
    <button onclick="loadCandidates()">Refresh</button>
  </div>
  <div class="card-body">
    <div id="loading" style="display: none;">Loading...</div>
    <div id="empty" style="display: none;">No candidates found</div>
    <table id="candidatesTable">
      <thead>
        <tr>
          <th>Name</th>
          <th>Email</th>
        </tr>
      </thead>
      <tbody id="candidatesBody">
        <!-- Populated by JavaScript -->
      </tbody>
    </table>
  </div>
</div>

<script>
let candidates = [];
let loading = false;

function loadCandidates() {
  loading = true;
  document.getElementById('loading').style.display = 'block';
  
  fetch('/api/candidates')
    .then(res => res.json())
    .then(data => {
      candidates = data;
      renderCandidates();
      loading = false;
      document.getElementById('loading').style.display = 'none';
    });
}

function renderCandidates() {
  const tbody = document.getElementById('candidatesBody');
  if (candidates.length === 0) {
    document.getElementById('empty').style.display = 'block';
    tbody.innerHTML = '';
  } else {
    document.getElementById('empty').style.display = 'none';
    tbody.innerHTML = candidates.map(c => `
      <tr>
        <td>${c.name}</td>
        <td>${c.email}</td>
      </tr>
    `).join('');
  }
}
</script>
```

### Angular Template
```html
<div class="card">
  <div class="card-header">
    <h2>Candidates</h2>
    <button (click)="loadCandidates()">Refresh</button>
  </div>
  <div class="card-body">
    <div *ngIf="loading">Loading...</div>
    <div *ngIf="!loading && candidates.length === 0">No candidates found</div>
    <table *ngIf="!loading && candidates.length > 0">
      <thead>
        <tr>
          <th>Name</th>
          <th>Email</th>
        </tr>
      </thead>
      <tbody>
        <tr *ngFor="let candidate of candidates">
          <td>{{ candidate.name }}</td>
          <td>{{ candidate.email }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</div>
```

### Angular Component TypeScript
```typescript
export class CandidatesComponent implements OnInit {
  candidates: Candidate[] = [];
  loading: boolean = false;

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.loadCandidates();
  }

  loadCandidates(): void {
    this.loading = true;
    this.apiService.getCandidates().subscribe({
      next: (data) => {
        this.candidates = data;
        this.loading = false;
      }
    });
  }
}
```

## Common Patterns for TalentScan Components

### 1. Modal Pattern
```html
<!-- Show/Hide Modal -->
<div *ngIf="showModal" class="modal" (click)="closeModal()">
  <div class="modal-content" (click)="$event.stopPropagation()">
    <div class="modal-header">
      <h3>{{ modalTitle }}</h3>
      <button class="modal-close" (click)="closeModal()">
        <i class="fas fa-times"></i>
      </button>
    </div>
    <div class="modal-body">
      <!-- Modal content -->
    </div>
  </div>
</div>
```

### 2. Form Pattern
```html
<form (ngSubmit)="onSubmit()">
  <div class="form-group">
    <label for="title">Title *</label>
    <input 
      type="text" 
      id="title" 
      [(ngModel)]="title"
      name="title"
      required
      class="form-input">
  </div>
  
  <div class="form-group">
    <label for="description">Description *</label>
    <textarea 
      id="description" 
      [(ngModel)]="description"
      name="description"
      required
      class="form-textarea"
      rows="8"></textarea>
  </div>
  
  <div class="form-actions">
    <button type="submit" class="btn btn-primary">
      <i class="fas fa-save"></i> Save
    </button>
    <button type="button" (click)="cancel()" class="btn btn-secondary">
      Cancel
    </button>
  </div>
</form>
```

### 3. Table with Actions Pattern
```html
<table class="candidates-table">
  <thead>
    <tr>
      <th>Name</th>
      <th>Email</th>
      <th>Actions</th>
    </tr>
  </thead>
  <tbody>
    <tr *ngFor="let item of items">
      <td>{{ item.name }}</td>
      <td>{{ item.email }}</td>
      <td>
        <button (click)="view(item)" class="btn btn-sm btn-primary">
          <i class="fas fa-eye"></i> View
        </button>
        <button (click)="edit(item)" class="btn btn-sm btn-outline">
          <i class="fas fa-edit"></i> Edit
        </button>
        <button (click)="delete(item)" class="btn btn-sm btn-danger">
          <i class="fas fa-trash"></i> Delete
        </button>
      </td>
    </tr>
  </tbody>
</table>
```

### 4. Loading/Empty States Pattern
```html
<div class="card-body">
  <!-- Loading State -->
  <div *ngIf="loading" class="loading-state">
    <i class="fas fa-spinner fa-spin"></i>
    <p>Loading...</p>
  </div>

  <!-- Empty State -->
  <div *ngIf="!loading && items.length === 0" class="empty-state">
    <i class="fas fa-inbox"></i>
    <h3>No Items Found</h3>
    <p>Add items to get started</p>
  </div>

  <!-- Content -->
  <div *ngIf="!loading && items.length > 0">
    <!-- Your content here -->
  </div>
</div>
```

### 5. Dropdown/Select Pattern
```html
<select [(ngModel)]="selectedId" (change)="onSelectionChange()" class="form-select">
  <option value="">Select an option...</option>
  <option *ngFor="let item of items" [value]="item.id">
    {{ item.title }}
  </option>
</select>
```

### 6. File Upload Pattern
```html
<div class="upload-area">
  <input 
    type="file" 
    #fileInput
    (change)="onFileSelected($event)"
    accept=".pdf"
    multiple
    hidden>
  
  <button (click)="fileInput.click()" class="btn btn-outline btn-block">
    <i class="fas fa-upload"></i> Choose Files
  </button>
  
  <small class="upload-hint">PDF files only, max 10MB</small>
</div>
```

### 7. Badge/Status Pattern
```html
<span 
  class="badge" 
  [class.badge-success]="status === 'completed'"
  [class.badge-warning]="status === 'pending'"
  [class.badge-danger]="status === 'error'">
  {{ status | titlecase }}
</span>
```

### 8. Score Display Pattern
```html
<span 
  class="score" 
  [class.score-high]="score >= 80"
  [class.score-medium]="score >= 60 && score < 80"
  [class.score-low]="score < 60">
  {{ score }}%
</span>
```

## Tips for Converting talentscan-web-app HTML

1. **Remove all `id` attributes** - Use template variables (`#name`) or property binding instead
2. **Remove inline `onclick`** - Use `(click)="method()"`
3. **Remove `style="display: none"`** - Use `*ngIf="condition"`
4. **Convert `.innerHTML` manipulation** - Use `*ngFor` and interpolation
5. **Convert form inputs** - Add `[(ngModel)]` for two-way binding
6. **Keep all CSS classes** - They're already in `styles.css`
7. **Use `*ngIf` for modals** - Instead of adding/removing classes
8. **Keep Font Awesome icons** - They work as-is

## Next Steps

1. Start with the **Candidates component** - template is provided in `COMPONENT_TEMPLATES.md`
2. Copy the template to `src/app/components/candidates/candidates.html`
3. Test it by running `ng serve` and navigating to `/candidates`
4. Once Candidates works, use it as a reference for other components
5. Convert Dashboard, Job Descriptions, and Reports following the same patterns

## Common Mistakes to Avoid

❌ **Don't use `document.getElementById()`** - Use template variables or property binding  
❌ **Don't manipulate DOM directly** - Let Angular handle it with directives  
❌ **Don't forget `*` in `*ngIf` and `*ngFor`** - The asterisk is required  
❌ **Don't forget to import `FormsModule`** - Required for `[(ngModel)]`  
❌ **Don't use `onclick` in HTML** - Use `(click)` instead  

✅ **Do use Angular directives** - `*ngIf`, `*ngFor`, `*ngSwitch`  
✅ **Do use property binding** - `[property]="value"`  
✅ **Do use event binding** - `(event)="handler()"`  
✅ **Do use interpolation** - `{{ variable }}`  
✅ **Do keep CSS classes** - They're already styled  

---

**You're almost done!** All the TypeScript logic is complete. Just create the HTML templates and you'll have a fully functional Angular application!
