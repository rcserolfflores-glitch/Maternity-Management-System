
/* Utility: escape HTML */
function escapeHtml(s){ if(s===null||s===undefined) return ''; return String(s).replace(/[&<>"'`]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','`':'&#96;'}[c])); }

// Inline/floating lab upload message helper (floats next to file input)
let _labMsgTimeout = null;
function setLabMessage(msg, type){
  try{
    // remove any existing floating message
    const existing = document.getElementById('labFloatingMsg');
    if(existing) existing.remove();

    // target the visible file button/input
    const target = document.getElementById('labFileBtn') || document.getElementById('labFile');
    // create floating container
    const wrap = document.createElement('div'); wrap.id = 'labFloatingMsg';
    wrap.setAttribute('role','alert');
    Object.assign(wrap.style, {
      position: 'absolute',
      zIndex: 1600,
      padding: '8px 12px',
      borderRadius: '8px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      boxShadow: '0 8px 20px rgba(16,24,40,0.12)',
      fontSize: '0.95rem',
      maxWidth: '320px'
    });

    // icon
    const icon = document.createElement('span'); icon.style.display='inline-flex'; icon.style.alignItems='center'; icon.style.justifyContent='center'; icon.style.width='28px'; icon.style.height='28px'; icon.style.borderRadius='6px'; icon.style.flex='0 0 auto';
    const txt = document.createElement('div'); txt.textContent = msg || '';

    if(type === 'error'){
      wrap.style.background = '#fff3f0'; wrap.style.border = '1px solid #f4c6c6'; wrap.style.color = '#7a221f'; icon.textContent = '!'; icon.style.background = '#ffb86b';
    } else if(type === 'success'){
      wrap.style.background = '#f0fff6'; wrap.style.border = '1px solid #bdeccf'; wrap.style.color = '#064c2a'; icon.textContent = '✓'; icon.style.background = '#bdeccf';
    } else {
      wrap.style.background = '#fffbf0'; wrap.style.border = '1px solid #f3e0b8'; wrap.style.color = '#5b3f00'; icon.textContent = 'i'; icon.style.background = '#ffd86b';
    }
    icon.style.fontWeight = '700'; icon.style.color = '#fff';
    wrap.appendChild(icon); wrap.appendChild(txt);

    // position near target
    if(target && target.getBoundingClientRect){
      const rect = target.getBoundingClientRect();
      document.body.appendChild(wrap);
      // default placement below the element, centered
      const left = Math.max(8, rect.left + (rect.width/2) - 140);
      const top = rect.bottom + 10 + window.scrollY;
      wrap.style.left = `${left}px`;
      wrap.style.top = `${top}px`;
    } else {
      // fallback: place near progress area
      const prog = document.getElementById('labUploadProgressWrap');
      if(prog && prog.getBoundingClientRect){ const r = prog.getBoundingClientRect(); document.body.appendChild(wrap); wrap.style.left = `${r.left}px`; wrap.style.top = `${r.bottom + 8 + window.scrollY}px`; }
      else { document.body.appendChild(wrap); wrap.style.position='fixed'; wrap.style.right='18px'; wrap.style.bottom='18px'; }
    }

    // auto-hide
    if(_labMsgTimeout) clearTimeout(_labMsgTimeout);
    _labMsgTimeout = setTimeout(()=>{ try{ document.getElementById('labFloatingMsg')?.remove(); }catch(e){} }, 5200);

    // dismiss on click
    wrap.addEventListener('click', ()=>{ try{ wrap.remove(); if(_labMsgTimeout) clearTimeout(_labMsgTimeout); }catch(e){} });
  }catch(e){ console.error('setLabMessage error', e); }
}

/* Lightweight toast notifications (used across this page) */
function showToast(message, type = 'info', timeout = 3500){
  try{
    // create container if missing
    let container = document.getElementById('globalToastContainer');
    if(!container){
      container = document.createElement('div');
      container.id = 'globalToastContainer';
      Object.assign(container.style, {
        position: 'fixed',
        right: '18px',
        bottom: '18px',
        zIndex: 1400,
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        alignItems: 'flex-end',
        pointerEvents: 'none'
      });
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = 'app-toast';
    toast.setAttribute('role','status');
    // base styles
    Object.assign(toast.style, {
      pointerEvents: 'auto',
      minWidth: '180px',
      maxWidth: '420px',
      padding: '10px 14px',
      borderRadius: '10px',
      color: '#123',
      boxShadow: '0 10px 28px rgba(16,24,40,0.12)',
      fontSize: '0.95rem',
      lineHeight: '1.2',
      transform: 'translateY(12px)',
      opacity: '0',
      transition: 'transform 220ms ease, opacity 220ms ease'
    });

    // color by type
    if(type === 'success'){
      toast.style.background = '#e9fff2';
      toast.style.border = '1px solid #bdeccf';
      toast.style.color = '#064c2a';
    } else if(type === 'error'){
      toast.style.background = '#fff3f3';
      toast.style.border = '1px solid #f4c6c6';
      toast.style.color = '#601212';
    } else if(type === 'warn' || type === 'warning'){
      toast.style.background = '#fffbf0';
      toast.style.border = '1px solid #f3e0b8';
      toast.style.color = '#5b3f00';
    } else {
      toast.style.background = '#f6f6ff';
      toast.style.border = '1px solid #e1dbff';
      toast.style.color = '#2e1576';
    }

    toast.textContent = message || '';

    // close on click
    toast.addEventListener('click', ()=>{
      try{ toast.style.opacity = '0'; toast.style.transform = 'translateY(12px)'; setTimeout(()=>{ try{ toast.remove(); }catch(e){} }, 260); }catch(e){}
    });

    container.appendChild(toast);
    // force reflow then show
    requestAnimationFrame(()=>{ toast.style.opacity = '1'; toast.style.transform = 'translateY(0)'; });

    // auto remove
    setTimeout(()=>{
      try{ toast.style.opacity = '0'; toast.style.transform = 'translateY(12px)'; setTimeout(()=>{ try{ toast.remove(); }catch(e){} }, 260); }catch(e){}
    }, timeout);
    return toast;
  }catch(e){ try{ console.error('showToast error', e); }catch(_){} }
}

// Wire patient info modal close button with proper focus/aria handling
try{
  (function(){
    const closeBtn = document.getElementById('patientInfoClose');
    function hidePatientModal(){
      try{
        const modal = document.getElementById('patientInfoModal');
        if(!modal) return;
        // restore focus to the element that had it before modal opened
        try{ const prev = window.__lastFocusedBeforePatientModal; if(prev && typeof prev.focus === 'function'){ prev.focus(); } }catch(e){}
        // hide and mark hidden for assistive tech
        modal.style.display = 'none';
        modal.setAttribute('aria-hidden','true');
        // clear stored ref
        try{ window.__lastFocusedBeforePatientModal = null; }catch(e){}
      }catch(e){ /* ignore */ }
    }

    if(closeBtn){ closeBtn.addEventListener('click', function(e){ e.preventDefault(); hidePatientModal(); }); }

    // also allow clicking outside modal to close (respect focus restore)
    document.addEventListener('click', function(e){
      try{
        const modal = document.getElementById('patientInfoModal'); if(!modal) return;
        if(modal.style.display !== 'flex') return;
        const dialog = modal.querySelector('div'); if(dialog && !dialog.contains(e.target)){
          hidePatientModal();
        }
      }catch(err){}
    });
  })();
}catch(e){ /* ignore wiring errors */ }

// Promise-based confirmation dialog using the Action Confirm Modal (fallbacks to native confirm())
function showConfirmDialog(title, message){
  return new Promise((resolve)=>{
    try{
      const modal = document.getElementById('actionConfirmModal');
      const msgEl = document.getElementById('actionConfirmMessage');
      const titleEl = document.getElementById('actionConfirmTitle');
      const okBtn = document.getElementById('actionConfirmOkBtn');
      const cancelBtn = document.getElementById('actionConfirmCancelBtn');
      const closeBtn = document.getElementById('actionConfirmClose');
      if(!modal || !okBtn || !cancelBtn){
        // fallback
        const ok = confirm(message || (title || 'Are you sure?'));
        resolve(!!ok);
        return;
      }
      titleEl && (titleEl.textContent = title || 'Confirm');
      msgEl && (msgEl.textContent = message || 'Are you sure?');
      modal.style.display = 'flex'; modal.setAttribute('aria-hidden','false');

      function cleanup(){
        try{ modal.style.display = 'none'; modal.setAttribute('aria-hidden','true'); }catch(_){}
        okBtn.removeEventListener('click', onOk);
        cancelBtn.removeEventListener('click', onCancel);
        closeBtn.removeEventListener('click', onCancel);
        document.removeEventListener('keydown', onKey);
      }
      function onOk(){ cleanup(); resolve(true); }
      function onCancel(){ cleanup(); resolve(false); }
      function onKey(e){ if(e.key === 'Escape') onCancel(); }

      okBtn.addEventListener('click', onOk);
      cancelBtn.addEventListener('click', onCancel);
      closeBtn.addEventListener('click', onCancel);
      document.addEventListener('keydown', onKey);
    }catch(err){ console.error('showConfirmDialog error', err); const ok = confirm(message || (title || 'Are you sure?')); resolve(!!ok); }
  });
}

/* Format a YYYY-MM-DD date into DD/MM/YYYY for display. Returns empty string for falsy/invalid input. */
function formatDateToDisplay(d){ if(!d) return ''; try{ const parts = d.split('-'); if(parts.length!==3) return d; return `${parts[2]}/${parts[1]}/${parts[0]}`; } catch(e){ return d; } }

/* Format a datetime string like "YYYY-MM-DD HH:MM:SS" or ISO into "DD/MM/YYYY h:MM AM/PM" */
function formatDateTimeToDisplay(dt){ if(!dt) return ''; try{
    // normalize separator (accept space or T)
    const s = String(dt).trim();
    // try to split date and time
    let datePart = s, timePart = '';
    if(s.indexOf('T') !== -1){ [datePart, timePart] = s.split('T'); }
    else if(s.indexOf(' ') !== -1){ [datePart, timePart] = s.split(' '); }
    else { datePart = s; timePart = ''; }
    const dParts = datePart.split('-');
    if(dParts.length !== 3) return s;
    const yyyy = Number(dParts[0]) || 0;
    const mm = Number(dParts[1]) - 1;
    const dd = Number(dParts[2]) || 0;
    let hh = 0, min = 0, sec = 0;
    if(timePart){
      const t = timePart.split(':');
      hh = Number(t[0]) || 0; min = Number(t[1]) || 0; sec = Number(t[2]) || 0;
    }
    const dtObj = new Date(yyyy, mm, dd, hh, min, sec);
    if(isNaN(dtObj.getTime())) return s;
    const hours = dtObj.getHours();
    const minutes = String(dtObj.getMinutes()).padStart(2,'0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const hour12 = ((hours + 11) % 12) + 1;
    const dateFmt = `${String(dd).padStart(2,'0')}/${String(dParts[1])}/${String(yyyy)}`;
    return `${dateFmt} ${hour12}:${minutes} ${ampm}`;
  } catch(e){ return dt; } }

/* Format a time string like "HH:MM" or "HH:MM:SS" into "h:MM AM/PM" */
function formatTimeToDisplay(t){ if(!t) return ''; try{
    const s = String(t).trim();
    const parts = s.split(':');
    if(parts.length < 1) return s;
    const hh = Number(parts[0]) || 0;
    const mm = parts.length > 1 ? Number(parts[1]) : 0;
    const ampm = hh >= 12 ? 'PM' : 'AM';
    const hour12 = ((hh + 11) % 12) + 1;
    return `${hour12}:${String(mm).padStart(2,'0')} ${ampm}`;
  }catch(e){ return t; } }

/* Panel switching from sidebar */
const navItems = document.querySelectorAll('nav.sidebar .nav-item');
const panels = {
  overview: document.getElementById('panel-overview'),
  manage: document.getElementById('panel-manage'),
  newborn: document.getElementById('panel-newborn'),
  medical: document.getElementById('panel-medical'),
  prescriptions: document.getElementById('panel-prescriptions'),
  inventory: document.getElementById('panel-inventory'),
  payments: document.getElementById('panel-payments'),
  patients: document.getElementById('panel-patients'),
  lab: document.getElementById('panel-lab'), // optional, if you add the panel
  photoshoot: document.getElementById('panel-photoshoot')
};
navItems.forEach(item=>{
  item.addEventListener('click', ()=>{
    navItems.forEach(n=>n.classList.toggle('active', n===item));
    const key = item.dataset.panel;
    Object.keys(panels).forEach(k => {
      panels[k] && (panels[k].hidden = (k !== key));
    });
    // load appropriate data when switching panels
    if(key === 'overview') loadOverviewAppointments();
    if(key === 'manage') loadManageAppointments();
    if(key === 'newborn'){
      // ensure patient mapping is ready so we can display mother names
      try { populateNewbornPatientSelect(); } catch(e){}
      loadNewborns();
    }
    if(key === 'patients') loadPatients();
    if(key === 'medical') loadMedicalRecords();
    if(key === 'medical') loadMedicalPatientsFromAppointments();
    if(key === 'prescriptions') loadPrescriptions();
    if(key === 'inventory' && typeof loadInventory === 'function') loadInventory();
    if(key === 'payments'){
      try{ if(typeof loadPayments === 'function') loadPayments(); }catch(_){ }
    }
    if(key === 'lab') loadLabResults && loadLabResults();
    if(key === 'photoshoot') try{ if(typeof loadPhotoshootPatients === 'function') loadPhotoshootPatients(); if(typeof loadPhotoshootList === 'function') loadPhotoshootList(); }catch(e){}
    // Reset scroll position so content starts at top when switching panels
    try{ window.scrollTo({ top: 0, left: 0, behavior: 'auto' }); document.documentElement.scrollTop = 0; document.body.scrollTop = 0; }catch(e){}
  });
});

// Activate a panel on initial load when `?panel=` is provided (or default to 'patients')
(function(){
  try{
    var serverRequested = '<?php echo isset($_GET["panel"]) ? addslashes($_GET["panel"]) : ''; ?>';
    var requested = '';
    if(serverRequested) requested = serverRequested;
    else {
      // fall back to URL param on the client side
      try{ const params = new URLSearchParams(window.location.search); requested = params.get('panel') || ''; }catch(e){}
    }
    if(!requested) requested = 'patients';
    const target = document.querySelector(`nav.sidebar .nav-item[data-panel="${requested}"]`);
    if(target){
      // simulate click to reuse existing handler
      target.click();
    } else {
      // if requested panel not found, fall back to patients
      const fallback = document.querySelector('nav.sidebar .nav-item[data-panel="patients"]');
      if(fallback) fallback.click();
    }
  }catch(e){ console.error('Error activating initial panel', e); }
})();

/* Helper: today's date in YYYY-MM-DD */
function todayDateString(){
  const t = new Date();
  const yyyy = t.getFullYear();
  const mm = String(t.getMonth()+1).padStart(2,'0');
  const dd = String(t.getDate()).padStart(2,'0');
  return `${yyyy}-${mm}-${dd}`;
}

/* ---------- Appointments (use get_appointments.php endpoints) ---------- */
/* Load appointments for overview (today's appointments) */
async function loadOverviewAppointments(){
  const tbody = document.querySelector('#overviewTable tbody');
  if(!tbody){ console.warn('Overview table not present on this page — skipping loadOverviewAppointments'); return; }
  tbody.innerHTML = `<tr><td colspan="5" style="color:var(--muted);padding:20px;text-align:center">Loading appointments…</td></tr>`;
  const date = todayDateString();
  try {
    // ensure credentials are always included so session cookies are sent
    const res = await fetch(`get_appointments.php?date=${encodeURIComponent(date)}`, { credentials: 'include' });
    if(!res.ok){
      const txt = await res.text().catch(()=>'(no body)');
      console.error('get_appointments.php responded with', res.status, txt);
      throw new Error('Network response not ok: ' + res.status);
    }
    let data;
    try{ data = await res.json(); } catch(parseErr){ const txt = await res.text().catch(()=>'(no body)'); console.error('Failed parsing JSON from get_appointments.php:', parseErr, txt); throw parseErr; }
    if(!data.success || !Array.isArray(data.appointments)) {
      tbody.innerHTML = `<tr><td colspan="5" style="color:var(--muted);padding:20px;text-align:center">No appointments found.</td></tr>`;
      return;
    }

    // Accept both server date/time naming conventions (date/time OR appointment_date/appointment_time)
    const rows = data.appointments
      .filter(a => ((a.visible === undefined) || Number(a.visible) === 1) && ((typeof a.date === 'string') || (typeof a.appointment_date === 'string')))
      .sort((a,b) => {
        const aDate = (a.date || a.appointment_date || '') + ' ' + (a.time || a.appointment_time || '');
        const bDate = (b.date || b.appointment_date || '') + ' ' + (b.time || b.appointment_time || '');
        return bDate.localeCompare(aDate);
      });

    if(rows.length === 0){
      tbody.innerHTML = `<tr><td colspan="5" style="color:var(--muted);padding:20px;text-align:center">No appointments for today.</td></tr>`;
      return;
    }

    tbody.innerHTML = rows.map(a=>{
      const id = escapeHtml(a.id || '');
      const patientName = escapeHtml(a.patient_name || a.patient || 'Unknown');
      const phone = escapeHtml(a.mobile_number || a.cellphone || '');
      const service = escapeHtml(a.service || '—');
      const dateText = escapeHtml(a.date || a.appointment_date || '');
      const timeRaw = (a.time || a.appointment_time || '');
      const timeText = escapeHtml(formatTimeToDisplay(timeRaw));
      const schedule = `${dateText}${timeText ? ' • ' + timeText : ''}`;
      const clinic = escapeHtml(a.address || a.clinic || '—');
      const rawStatus = (a.status || 'pending');
      const status = String(rawStatus).toLowerCase();

      // detect cancellations by patient using returned cancelled_by flag, cancelled_at timestamp, or status text
      const isCancelledByPatient = ((a.cancelled_by !== undefined && a.cancelled_by !== null && String(a.cancelled_by) !== '')
                || (a.cancelled_at !== undefined && a.cancelled_at !== null && String(a.cancelled_at).trim() !== '')
                || (status.includes('cancel') && status.includes('patient')));

      // normalize status for subsequent checks so cancelled-by-patient is treated as 'cancelled'
      const statusForChecks = isCancelledByPatient ? 'cancelled' : status;

      // determine completed state (date has passed and appointment not cancelled)
      const aptDate = (a.date || a.appointment_date || '');
      const todayStr = date; // from outer scope: today's date string YYYY-MM-DD
      const isCompleted = (statusForChecks.indexOf('completed') !== -1) || (aptDate && todayStr && aptDate < todayStr && statusForChecks.indexOf('cancel') === -1);

      let statusHtml = '';
      if (isCancelledByPatient) {
        statusHtml = `<span class="status-badge status-cancelled">Cancelled by patient</span>`;
      } else if (isCompleted) {
        statusHtml = `<span class="status-badge status-completed">Completed</span>`;
      } else {
        statusHtml = statusForChecks.includes('confirm') ? `<span class="status-badge status-confirmed">${escapeHtml(rawStatus)}</span>` :
                     statusForChecks.includes('cancel') ? `<span class="status-badge status-cancelled">${escapeHtml(rawStatus)}</span>` :
                     `<span class="status-badge status-pending">${escapeHtml(rawStatus)}</span>`;
      }

      const viewBtn = `<button class="btn btn-view" data-action="view" data-id="${id}">View</button>`;
      // only show action buttons when not completed and not cancelled
      // hide action buttons for midwife view — midwives only view schedules
      const showActions = false;
      const acceptBtn = showActions ? `<button class="btn btn-approve" data-action="confirm" data-id="${id}">Accept</button>` : '';
      const declineBtn = showActions ? `<button class="btn btn-decline" data-action="cancel" data-id="${id}">Decline</button>` : '';

      const rowClass = isCancelledByPatient ? 'cancelled-by-patient' : '';

      return `<tr data-id="${id}" class="${rowClass}">
                <td>${patientName}${phone ? `<div style="color:var(--muted);font-size:0.85rem">${phone}</div>` : ''}</td>
                <td>${service}</td>
                <td>${schedule}</td>
                <td style="white-space:nowrap">${viewBtn} ${clinic ? `<div style="color:var(--muted);font-size:0.85rem">${clinic}</div>` : ''}</td>
                <td style="white-space:nowrap">${statusHtml} ${acceptBtn} ${declineBtn}</td>
              </tr>`;
    }).join('');

    // wire buttons
    document.querySelectorAll('#overviewTable button').forEach(btn=>{
      btn.addEventListener('click', async (e)=>{
        const action = e.currentTarget.dataset.action;
        const apptId = e.currentTarget.dataset.id;
        if(!apptId) return;
        if(action === 'view'){
          try{
            const r = await fetch(`get_appointment_details.php?id=${encodeURIComponent(apptId)}`, { credentials: 'include' });
            if(!r.ok){ const t = await r.text().catch(()=>'(no body)'); console.error('get_appointment_details.php error', r.status, t); alert('Failed to load patient details (server error)'); return; }
            let j;
            try{ j = await r.json(); } catch(parseErr){ const t = await r.text().catch(()=>'(no body)'); console.error('Failed parsing JSON from get_appointment_details.php', parseErr, t); alert('Failed to load patient details (invalid response)'); return; }
            if(j.success && j.appointment){
              const ap = j.appointment;
              // populate modal (fields from patient_details)
              const modal = document.getElementById('patientInfoModal');
                // appointment details endpoint may return flattened patient fields (name/mobile_number/etc.)
                document.getElementById('mi_name').textContent = ap.name || ap.patient_name || '-';
                document.getElementById('mi_age').textContent = ap.age || '-';
                document.getElementById('mi_address').textContent = ap.address || '-';
                document.getElementById('mi_bday').textContent = ap.birthday || ap.bday || '-';
                document.getElementById('mi_mobile').textContent = ap.mobile_number || ap.cellphone || '-';
                document.getElementById('mi_email').textContent = ap.email || '-';
                document.getElementById('mi_obstetric').textContent = ap.obstetric_history || ap.obstetric || '-';
                const _mi_notes = document.getElementById('mi_notes'); if(_mi_notes) _mi_notes.textContent = ap.notes || '-';
              // open modal accessibly: save previous focus, expose to AT, and move focus to close button
              try{ window.__lastFocusedBeforePatientModal = document.activeElement; }catch(e){}
              modal.style.display = 'flex';
              modal.setAttribute('aria-hidden','false');
              try{ const closeBtn = document.getElementById('patientInfoClose'); if(closeBtn) closeBtn.focus(); }catch(e){}
            } else {
              alert('Unable to load patient details.');
            }
          } catch(err){ console.error(err); alert('Network error while fetching details.'); }
          return;
        }

        // accept / decline (use modal dialog)
        if(action === 'confirm' || action === 'cancel'){
          const confirmText = action === 'confirm' ? 'Accept this appointment?' : 'Decline this appointment?';
          const ok = await showConfirmDialog('Confirm', confirmText);
          if(!ok) return;
          try{
            const statusToSend = action === 'confirm' ? 'Confirmed' : 'Cancelled by midwife';
            const r = await fetch('update_appointment_status.php', { method:'POST', credentials:'include', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ appointment_id: apptId, status: statusToSend }) });
            if(!r.ok){ const t = await r.text().catch(()=>'(no body)'); console.error('update_appointment_status.php error', r.status, t); showToast('Failed to update appointment (server error)', 'error'); return; }
            const jr = await r.json();
            if(jr.success){ await loadOverviewAppointments(); await loadManageAppointments(); } else showToast('Failed: ' + (jr.message||'error'), 'error');
          } catch(err){ console.error(err); showToast('Network error', 'error'); }
        }
      });
    });

  } catch (err) {
    console.error('Failed loading overview appointments', err);
    tbody.innerHTML = `<tr><td colspan="5" style="color:var(--muted);padding:20px;text-align:center">Failed to load appointments.</td></tr>`;
  }
}

/* Load appointments for management (all upcoming) */
async function loadManageAppointments(userId){
  const tbody = document.querySelector('#manageTable tbody');
  tbody.innerHTML = `<tr><td colspan="6" style="color:var(--muted);padding:20px;text-align:center">Loading appointments…</td></tr>`;
  try {
    // fetch appointments (optionally filter by userId)
    let url = 'get_manage_appointments.php';
    if (userId) url += '?user_id=' + encodeURIComponent(userId);
    // use include so cookies/sessions are sent in different browser contexts
    const res = await fetch(url, { credentials: 'include' });
    if (!res.ok) {
      // read response body for debugging (may contain PHP error or helpful message)
      const body = await res.text().catch(() => '(no body)');
      console.error('get_appointments.php returned non-OK', res.status, res.statusText, body);
      if (res.status === 401) {
        tbody.innerHTML = `<tr><td colspan="6" style="color:var(--muted);padding:20px;text-align:center">Not authenticated — please log in.</td></tr>`;
        return;
      }
      if (res.status === 403) {
        tbody.innerHTML = `<tr><td colspan="6" style="color:var(--muted);padding:20px;text-align:center">Permission denied.</td></tr>`;
        return;
      }
      tbody.innerHTML = `<tr><td colspan="6" style="color:var(--muted);padding:20px;text-align:center">Failed to load appointments (server error).</td></tr>`;
      return;
    }
    let data;
    try {
      data = await res.json();
    } catch (parseErr) {
      const txt = await res.text().catch(()=>'(no body)');
      console.error('Failed parsing JSON from get_appointments.php:', parseErr, txt);
      tbody.innerHTML = `<tr><td colspan="6" style="color:var(--muted);padding:20px;text-align:center">Invalid server response while loading appointments.</td></tr>`;
      return;
    }
    if(!data.success || !Array.isArray(data.appointments)) {
      tbody.innerHTML = `<tr><td colspan="6" style="color:var(--muted);padding:20px;text-align:center">No appointments found.</td></tr>`;
      return;
    }

    // sort appointments so the most recently BOOKED appointment appears first for active/upcoming rows,
    // but ensure completed appointments are pushed to the bottom of the list.
    // prefer explicit booking timestamps if available (booked_at/created_at/created/booked),
    // otherwise fall back to appointment date/time (descending).
    let rows = data.appointments.slice().sort((a, b) => {
      // determine if each appointment should be considered 'completed'
      const todayNow = (typeof todayDateString === 'function') ? todayDateString() : null;
      const aAptDate = a.date || a.appointment_date || '';
      const bAptDate = b.date || b.appointment_date || '';
      const aStatus = String(a.status || '').toLowerCase();
      const bStatus = String(b.status || '').toLowerCase();
      const aCancelled = !!(a.cancelled_by || a.cancelled_at || (aStatus && /cancel/i.test(aStatus)));
      const bCancelled = !!(b.cancelled_by || b.cancelled_at || (bStatus && /cancel/i.test(bStatus)));
      const aCompleted = (!aCancelled && aAptDate && todayNow && aAptDate < todayNow) || aStatus.includes('completed');
      const bCompleted = (!bCancelled && bAptDate && todayNow && bAptDate < todayNow) || bStatus.includes('completed');

      // push completed appointments to the end
      if (aCompleted && !bCompleted) return 1;
      if (!aCompleted && bCompleted) return -1;

      // both completed or both not completed — apply booking/date ordering
      const aBooked = a.booked_at || a.created_at || a.created || a.booked || '';
      const bBooked = b.booked_at || b.created_at || b.created || b.booked || '';
      try {
        if (aBooked && bBooked) {
          const ta = Date.parse(String(aBooked)) || 0;
          const tb = Date.parse(String(bBooked)) || 0;
          if (ta !== tb) return tb - ta; // newer bookings first
        } else if (aBooked && !bBooked) {
          return -1; // a has booking timestamp, put it before b
        } else if (!aBooked && bBooked) {
          return 1;
        }
      } catch (e) {
        // ignore parse errors and fall through to appointment date fallback
      }

      // fallback: compare appointment date/time (descending)
      const aDate = (a.date || a.appointment_date || '') + ' ' + (a.time || a.appointment_time || '');
      const bDate = (b.date || b.appointment_date || '') + ' ' + (b.time || b.appointment_time || '');
      const pa = Date.parse(aDate) || 0;
      const pb = Date.parse(bDate) || 0;
      if (pa !== pb) return pb - pa;
      return String(bDate).localeCompare(String(aDate));
    });
    // remove appointments with no identifiable patient (avoid showing 'Unknown' rows)
    rows = rows.filter(a => {
      const name = a.patient_name || (a.patient && a.patient.name) || a.patient || '';
      if(!name) return false;
      const s = String(name).trim().toLowerCase();
      if(!s) return false;
      if(s === 'unknown' || s === 'n/a' || s === 'anonymous') return false;
      return true;
    });

    // Auto-complete past appointments that are confirmed.
    try{
      const todayNow = todayDateString();
      const toComplete = [];
      rows.forEach(a => {
        const aptDate = a.date || a.appointment_date || '';
        const status = String(a.status || '').toLowerCase();
        const isCancelled = !!(a.cancelled_by || a.cancelled_at || (status && /cancel/i.test(status)));
        const isConfirmed = status.includes('confirm');
        if(aptDate && todayNow && aptDate < todayNow && isConfirmed && !isCancelled){
          const id = a.id || a.appointment_id || a.appointmentId || '';
          if(id) toComplete.push(id);
        }
      });
      if(toComplete.length){
        await Promise.all(toComplete.map(id => fetch('update_appointment_status.php', { method: 'POST', credentials: 'include', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ appointment_id: id, status: 'completed' }) }).catch(()=>null)));
        // reflect change locally so the UI shows Completed immediately
        rows = rows.map(a => { const id = a.id || a.appointment_id || a.appointmentId || ''; if(id && toComplete.indexOf(id) !== -1){ a.status = 'completed'; } return a; });
      }
    }catch(e){ console.error('Auto-complete appointments failed', e); }

    if(rows.length === 0){
      tbody.innerHTML = `<tr><td colspan="6" style="color:var(--muted);padding:20px;text-align:center">No appointments available.</td></tr>`;
      return;
    }

    tbody.innerHTML = rows.map(a=>{
      const id = escapeHtml(a.id || '');
      const patientName = escapeHtml(a.patient_name || a.patient || 'Unknown');
      const phone = escapeHtml(a.mobile_number || a.cellphone || '');
      const service = escapeHtml(a.service || '—');
      const dateText = escapeHtml(a.date || a.appointment_date || '');
      const timeRaw = (a.time || a.appointment_time || '');
      const timeText = escapeHtml(formatTimeToDisplay(timeRaw));
      
      const rawStatus = a.status || 'pending';
      const status = String(rawStatus).toLowerCase();
      const aptDate = (a.date || a.appointment_date || '');
      const todayNow = todayDateString();

      // detect cancellations made by the patient using returned cancelled_by flag or cancelled_at timestamp,
      // or when the status text explicitly mentions "patient" cancellation
      const isCancelledByPatient = ((a.cancelled_by !== undefined && a.cancelled_by !== null && String(a.cancelled_by) !== '')
                || (a.cancelled_at !== undefined && a.cancelled_at !== null && String(a.cancelled_at).trim() !== '')
                || (status.includes('cancel') && status.includes('patient')));

      // normalize status for subsequent checks so cancelled-by-patient is treated as 'cancelled'
      const statusForChecks = isCancelledByPatient ? 'cancelled' : status;

      // If appointment date already passed and not cancelled, mark Completed
      const isCompleted = (statusForChecks.indexOf('completed') !== -1) || (aptDate && todayNow && aptDate < todayNow && statusForChecks !== 'cancelled');
      const isConfirmed = statusForChecks.includes('confirm');
      let statusHtml = '';
      if (isCancelledByPatient) {
        statusHtml = `<span class="status-badge status-cancelled">Cancelled by patient</span>`;
      } else if (isCompleted) {
        statusHtml = `<span class="status-badge status-completed">Completed</span>`;
      } else {
        statusHtml = isConfirmed ? `<span class="status-badge status-confirmed">${escapeHtml(rawStatus)}</span>` :
                   statusForChecks === 'cancelled' ? `<span class="status-badge status-cancelled">${escapeHtml(rawStatus)}</span>` :
                   `<span class="status-badge status-pending">${escapeHtml(rawStatus)}</span>`;
      }

      // hide action buttons for midwife view — midwives only view schedules
      const showActions = false;
      const approveBtn = showActions ? `<button class="btn btn-approve" data-action="confirm" data-id="${id}">Confirm</button>` : '';
      const approveRescheduleBtn = showActions && a.requested_date ? `<button class="btn" data-action="approve_reschedule" data-id="${id}">Approve Reschedule</button>` : '';
      const cancelBtn  = showActions ? `<button class="btn btn-decline" data-action="cancel" data-id="${id}">Cancel</button>` : '';
      // View button removed
      const rowClass = isCancelledByPatient ? 'cancelled-by-patient' : '';

      return `<tr data-id="${id}" class="${rowClass}">
                <td>${patientName}${phone ? `<div style="color:var(--muted);font-size:0.85rem">${phone}</div>` : ''}</td>
                <td>${service}</td>
                <td>${dateText}</td>
                <td>${timeText}</td>
                <td>${statusHtml}</td>
                <td style="white-space:nowrap">${approveBtn} ${approveRescheduleBtn} ${cancelBtn}</td>
              </tr>`;
    }).join('');

    // wire action buttons
    document.querySelectorAll('#manageTable button').forEach(btn=>{
      btn.addEventListener('click', onManageAction);
    });

  } catch (err) {
    console.error('Failed loading manage appointments', err);
    tbody.innerHTML = `<tr><td colspan="6" style="color:var(--muted);padding:20px;text-align:center">Failed to load appointments.</td></tr>`;
  }
}

/* Handler for approve/cancel/view actions */
async function onManageAction(e){
  const btn = e.currentTarget;
  const action = btn.dataset.action;
  const apptId = btn.dataset.id;
  if(!apptId) return;

  if(action === 'view'){
    // fetch full appointment details from get_appointment_details.php
    try {
      const res = await fetch(`get_appointment_details.php?id=${encodeURIComponent(apptId)}`, { credentials: 'same-origin' });
      if(res.ok){
        const data = await res.json();
        if(data.success && data.appointment){
          const appt = data.appointment;
          const patientObj = appt.patient || {};
          const patientName = patientObj.name || appt.patient_name || 'Unknown';
          const clinic = patientObj.clinic || appt.clinic || '-';
          const phone = patientObj.cellphone || appt.cellphone || '-';
          const address = patientObj.address || appt.address || '-';
          const service = appt.service || '-';
          const date = appt.date || '-';
          const time = appt.time || '-';
          const status = appt.status || '-';
          const notes = appt.notes || '';

          // populate the patient info modal (use same fields as overview handler)
          try{
            const modal = document.getElementById('patientInfoModal');
            if(modal){
              document.getElementById('mi_name').textContent = appt.name || appt.patient_name || patientName || '-';
              document.getElementById('mi_age').textContent = appt.age || '-';
              document.getElementById('mi_address').textContent = appt.address || address || '-';
              document.getElementById('mi_bday').textContent = appt.birthday || appt.bday || '-';
              document.getElementById('mi_mobile').textContent = appt.mobile_number || appt.cellphone || phone || '-';
              document.getElementById('mi_email').textContent = appt.email || '-';
              document.getElementById('mi_obstetric').textContent = appt.obstetric_history || appt.obstetric || '-';
              const _mi_notes = document.getElementById('mi_notes'); if(_mi_notes) _mi_notes.textContent = appt.notes || notes || '-';
              try{ window.__lastFocusedBeforePatientModal = document.activeElement; }catch(e){}
              modal.style.display = 'flex';
              modal.setAttribute('aria-hidden','false');
              try{ const cb = document.getElementById('patientInfoClose'); if(cb) cb.focus(); }catch(e){}
            } else {
              alert([patientName, clinic, phone, address, service, date + ' ' + time, status, notes].join('\n'));
            }
          }catch(err){ console.error('Failed to open patient modal', err); alert('Unable to show patient details.'); }
          return;
        }
      }
    } catch (err) {
      // fallback
    }
    alert('Unable to load full appointment details. If this persists, contact the system administrator.');
    return;
  }

  // confirm action with midwife (use modal)
  const confirmText = action === 'confirm' ? 'mark this appointment as Confirmed' : 'cancel this appointment';
  const proceed = await showConfirmDialog('Confirm', `Are you sure you want to ${confirmText}?`);
  if(!proceed) return;

    try {
      if (action === 'approve_reschedule') {
        const res = await fetch('update_appointment_status.php', {
            method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ appointment_id: apptId, action: 'approve_reschedule' })
          });
          if (!res.ok) {
            const body = await res.text().catch(()=>'(no body)');
            console.error('approve_reschedule failed', res.status, res.statusText, body);
            alert('Server error while approving reschedule. See console for details.');
            return;
          }
          let result;
          try { result = await res.json(); } catch(parseErr){ const t = await res.text().catch(()=>'(no body)'); console.error('Invalid JSON from approve_reschedule', parseErr, t); alert('Invalid server response. See console.'); return; }
          if (result.success) { await loadManageAppointments(); await loadOverviewAppointments(); return; }
          else { alert('Failed: ' + (result.message || 'server error')); return; }
      }
        const newStatus = action === 'confirm' ? 'confirmed' : 'cancelled';
        const res = await fetch('update_appointment_status.php', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ appointment_id: apptId, status: newStatus }) });
        if (!res.ok) {
          const body = await res.text().catch(()=>'(no body)');
          console.error('update_appointment_status.php returned non-OK', res.status, res.statusText, body);
          if (res.status === 401) { alert('You are not authenticated. Please log in.'); return; }
          if (res.status === 403) { alert('You do not have permission to perform this action.'); return; }
          alert('Server error while updating appointment. See console for details.');
          return;
        }
        let result;
        try { result = await res.json(); } catch (parseErr) { const t = await res.text().catch(()=>'(no body)'); console.error('Invalid JSON from update_appointment_status.php', parseErr, t); alert('Invalid server response. See console.'); return; }
        if (data.success) {
          showToast(data.message || 'Profile saved successfully', 'success');
          if (data.data) {
            window.doctorProfile = data.data;
            try{ populateProfile(data.data); }catch(e){}
          } else {
            // fetch fresh profile (midwife)
            try{
              const gd = await fetch('get_midwife_info.php', { credentials: 'same-origin' });
              if(gd.ok){
                const jd = await gd.json();
                if(jd && jd.success && jd.data){ window.doctorProfile = jd.data; try{ populateProfile(jd.data); }catch(e){} }
              }
            } catch(_){ /* ignore */ }
          }
          closeDoctorCustomizeModal();
        } else {
          showToast('Error: ' + (data.message || 'Could not save'), 'error');
        }
      } catch (err) {
        console.error('Network/fetch error while saving midwife details:', err);
        showToast('Network error: ' + (err && err.message ? err.message : 'Failed to send request'), 'error');
      } finally {
        if(submitBtn) submitBtn.disabled = false;
      }
}

/* ---------- Newborns (form + listing) ---------- */
document.getElementById('newNewbornBtn')?.addEventListener('click', ()=> {
  document.getElementById('newbornForm').style.display = 'block';
  // ensure patient select is populated when opening the form
  populateNewbornPatientSelect();
});
document.getElementById('cancelNewbornBtn')?.addEventListener('click', ()=> {
  document.getElementById('newbornForm').style.display = 'none';
});
document.getElementById('saveNewbornBtn')?.addEventListener('click', async ()=>{
  const form = document.getElementById('formNewborn');
  const data = Object.fromEntries(new FormData(form).entries());
  // ensure patient_user_id is present
  if(!data.patient_user_id){ alert('Please choose a patient to associate this newborn with.'); return; }
  try {
    const res = await fetch('save_newborn_clean.php', {
      method:'POST', credentials:'same-origin',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify(data)
    });

    // read raw response text first so we can show HTML/PHP errors if any
    const rawText = await res.text().catch(()=>null);
    let j = null;
    try {
      j = rawText ? JSON.parse(rawText) : null;
    } catch(parseErr){
      console.error('save_newborn_clean.php returned non-JSON response', res.status, rawText);
      alert('Server error while saving newborn. See developer console for details.');
      return;
    }

    if(!j){
      alert('Empty response from server. See console for details.');
      return;
    }
    if(j.success){
      // clear edit id after successful save
      const idField = document.getElementById('newborn_record_id'); if(idField) idField.value = '';
      form.reset();
      document.getElementById('newbornForm').style.display = 'none';
      // reset Save button text in case it was 'Update Newborn'
      const saveBtn = document.getElementById('saveNewbornBtn'); if(saveBtn) saveBtn.textContent = 'Save Newborn';
      await loadNewborns();
      // refresh screening select after newborns change
      try{ populateScreeningNewbornSelect(); }catch(e){ console.error('populateScreeningNewbornSelect error', e); }
    } else {
      alert('Save failed: ' + (j.message||'server error'));
    }
  } catch(err){ console.error(err); alert('Network error'); }
});

// Map of patient_id => patient object (name, etc.) used to render mother name in lists
let patientsMap = {};
// map of newborn id/code => newborn object (populated by loadNewborns)
let newbornsMap = {};

async function populateNewbornPatientSelect(){
  const sel = document.getElementById('newbornPatientSelect');
  const motherInput = document.getElementById('newbornMotherName');
  if(!sel) return;
  sel.innerHTML = '<option value="">-- choose patient --</option>';
  try{
    const res = await fetch('get_patients.php', { credentials: 'include' });
    if(!res.ok){ console.error('get_patients.php failed', res.status); return; }
    const j = await res.json();
    if(!j.success || !Array.isArray(j.patients)) return;
    patientsMap = {};
    j.patients.forEach(p => {
      const id = p.user_id || p.id || p.userId || p.user_id;
      const name = p.name || p.patient_name || p.full_name || '';
      if(id == null) return;
      patientsMap[id] = p;
      const opt = document.createElement('option');
      opt.value = id;
      opt.textContent = name || (`#${id}`);
      sel.appendChild(opt);
    });
    // also populate prescription select if present
    const presSel = document.getElementById('prescriptionPatientSelect');
    if(presSel){
      // clear except first
      presSel.innerHTML = '<option value="">-- choose patient --</option>';
      Object.keys(patientsMap).forEach(k=>{
        const p = patientsMap[k];
        const o = document.createElement('option'); o.value = k; o.textContent = p.name || p.patient_name || '';
        presSel.appendChild(o);
      });
      presSel.addEventListener('change', ()=>{
        const v = presSel.value;
        const pname = (v && patientsMap[v]) ? (patientsMap[v].name || '') : '';
        const pin = document.getElementById('prescriptionPatientName'); if(pin) pin.value = pname;
      });
    }
    // when a patient is selected, prefill mother name field
    sel.addEventListener('change', ()=>{
      const v = sel.value;
      if(v && patientsMap[v]) motherInput.value = patientsMap[v].name || '';
      else motherInput.value = '';
      // when changing selection for a new record, clear any edit id
      const recId = document.getElementById('newborn_record_id'); if(recId) recId.value = '';
    });
  } catch(err){ console.error('Failed populating newborn patient select', err); }
}

async function loadNewborns(){
  const tbody = document.querySelector('#newbornsTable tbody');
  tbody.innerHTML = `<tr><td colspan="16" style="color:var(--muted);padding:20px;text-align:center">Loading newborn and screening records…</td></tr>`;
  try {
    const res = await fetch('get_newborns.php', { credentials: 'same-origin' });
    if(!res.ok){
      console.error('get_newborns.php returned non-OK', res.status, res.statusText);
      tbody.innerHTML = `<tr><td colspan="16" style="color:var(--muted);padding:20px;text-align:center">No newborn records.</td></tr>`;
      return;
    }

    let j;
    try{ j = await res.json(); } catch(parseErr){
      console.error('Failed parsing JSON from get_newborns.php', parseErr);
      tbody.innerHTML = `<tr><td colspan="16" style="color:var(--muted);padding:20px;text-align:center">No newborn records.</td></tr>`;
      return;
    }

    if(!j.success || !Array.isArray(j.newborns)) {
      tbody.innerHTML = `<tr><td colspan="16" style="color:var(--muted);padding:20px;text-align:center">No newborn records.</td></tr>`;
      return;
    }
    newbornsMap = {};
    // Fetch all screening records for all babies
    const screeningRecords = [];
    for(const n of j.newborns){
      const id = n.baby_id || n.newborn_code || n.newborn_id || n.id || '';
      newbornsMap[id] = n;
      try {
        const r = await fetch(`get_newborn_screening.php?baby_id=${encodeURIComponent(id)}`, { credentials: 'include' });
        if(r.ok){
          const jr = await r.json();
          if(jr && jr.success && jr.record) screeningRecords.push({ babyId: id, newborn: n, screening: jr.record });
          else screeningRecords.push({ babyId: id, newborn: n, screening: null });
        } else {
          screeningRecords.push({ babyId: id, newborn: n, screening: null });
        }
      } catch(e){ screeningRecords.push({ babyId: id, newborn: n, screening: null }); }
    }
    // Render combined table rows
    tbody.innerHTML = screeningRecords.map(rec => {
      const n = rec.newborn;
      const s = rec.screening || {};
      const pid = n.patient_user_id || n.patient_id || null;
      const mother = pid && patientsMap[pid] ? (patientsMap[pid].name || '') : (n.patient_name || n.mother_name || '');
      const babyName = n.child_name || n.baby_name || n.name || '';
      const gender = n.gender || n.sex || '';
      const dob = n.date_of_birth || n.date_delivery || n.dob || '';
      const wt = n.weight || n.wt || '';
      // const status = n.status || n.status_text || n.state || n.status_label || '';
      const dobDisplay = formatDateToDisplay(dob);
      // Screening columns
      const vitk = s.vit_k ? 'Yes' : 'No';
      const hepa = s.hepa_b ? 'Yes' : 'No';
      const bcg = s.bcg ? 'Yes' : 'No';
      const nbs = s.newborn_screening ? 'Yes' : 'No';
      const hearingTaken = s.hearing_taken ? 'Yes' : 'No';
      const hearingResult = s.hearing_result || '-';
      const resultFile = s.result_file_url ? `<a href="${escapeHtml(s.result_file_url)}" class="screening-file-link" data-file="${escapeHtml(s.result_file_url)}" target="_blank">View</a>` : '-';
      const lastSaved = formatDateTimeToDisplay(s.updated_at || s.created_at || '');
      const editBtn = `<button class="btn" data-action="edit-newborn" data-id="${escapeHtml(rec.babyId)}">View/Edit</button>`;
      return `<tr data-id="${escapeHtml(rec.babyId)}">
        <td>${escapeHtml(rec.babyId)}</td>
        <td>${escapeHtml(babyName)}</td>
        <td>${escapeHtml(gender)}</td>
        <td>${escapeHtml(dobDisplay)}</td>
        <td>${escapeHtml(wt)}</td>
        <td>${escapeHtml(mother)}</td>
        <td>${vitk}</td>
        <td>${hepa}</td>
        <td>${bcg}</td>
        <td>${nbs}</td>
        <td>${hearingTaken}</td>
        <td>${hearingResult}</td>
        <td>${resultFile}</td>
        <td style="white-space:nowrap">${editBtn}</td>
      </tr>`;
    }).join('');

    // wire edit buttons (use global newbornsMap)
    document.querySelectorAll('#newbornsTable button[data-action="edit-newborn"]').forEach(btn=>{
      btn.addEventListener('click', async (e) => {
        const id = e.currentTarget.dataset.id;
        const rec = newbornsMap[id];
        if(!rec){ alert('Record not found'); return; }
        populateNewbornForm(rec);
        // Also select the baby in the screening form and load its screening record
        const sel = document.getElementById('screeningNewbornSelect');
        if(sel){ sel.value = id; }
        if(typeof loadScreeningForBaby === 'function') await loadScreeningForBaby(id);
      });
    });
    // populate screening newborn select for the screening form
    try{ populateScreeningNewbornSelect(); }catch(e){ console.error('populateScreeningNewbornSelect error', e); }
    try{ loadNewbornScreenings(); }catch(e){ /* ignore */ }
  } catch(err){
    console.error(err);
    tbody.innerHTML = `<tr><td colspan="6" style="color:var(--muted);padding:20px;text-align:center">Failed to load newborn records.</td></tr>`;
  }
}

/* Fill the newborn form for editing an existing record */
function populateNewbornForm(rec){
  const formWrap = document.getElementById('newbornForm'); if(formWrap) formWrap.style.display = 'block';
  const idField = document.getElementById('newborn_record_id'); if(idField) idField.value = rec.id || '';
  const sel = document.getElementById('newbornPatientSelect');
  const motherInput = document.getElementById('newbornMotherName');
  if(rec.patient_user_id && sel){
    sel.value = rec.patient_user_id;
    if(patientsMap[rec.patient_user_id]) motherInput.value = patientsMap[rec.patient_user_id].name || '';
    else motherInput.value = rec.patient_name || '';
  } else {
    if(sel) sel.value = '';
    motherInput.value = rec.patient_name || rec.mother_name || '';
  }
  // populate other fields
  const setVal = (name, val) => { const el = document.querySelector(`#formNewborn [name="${name}"]`); if(el) el.value = val || ''; };
  setVal('child_name', rec.child_name || rec.baby_name || '');
  setVal('gender', rec.gender || '');
  // date input expects YYYY-MM-DD; server uses date_of_birth
  setVal('dob', rec.date_of_birth || rec.dob || '');
  setVal('time_of_birth', rec.time_of_birth || rec.time || '');
  setVal('blood_type', rec.blood_type || '');
  setVal('weight', rec.weight || '');
  setVal('notes', rec.notes || '');
  // change save button label to Update
  const saveBtn = document.getElementById('saveNewbornBtn'); if(saveBtn) saveBtn.textContent = 'Update Newborn';
}

/* ---------- Newborn Screening UI handlers ---------- */
function populateScreeningNewbornSelect(){
  const sel = document.getElementById('screeningNewbornSelect');
  if(!sel) return;
  // clear existing options
  sel.innerHTML = '<option value="">-- choose baby --</option>';
  Object.keys(newbornsMap).forEach(k=>{
    const n = newbornsMap[k];
    // display baby id if available, otherwise child name
    const babyId = k || (n.id || '');
    const label = (babyId && babyId !== 'undefined') ? `${babyId} — ${n.child_name || n.baby_name || ''}`.trim() : (n.child_name || n.baby_name || ('#'+(n.id||'')));
    const opt = document.createElement('option'); opt.value = babyId; opt.textContent = label; sel.appendChild(opt);
  });
}

document.getElementById('btnLoadScreening')?.addEventListener('click', async ()=>{
  const sel = document.getElementById('screeningNewbornSelect'); if(!sel) return;
  const val = sel.value; if(!val){ showToast('Choose a baby to load screening'); return; }
  await loadScreeningForBaby(val);
});

// helper: remove leading numeric id and separator from labels like "6 — BabyName"
function stripLeadingIdLabel(s){
  try{ if(!s) return s; return String(s).replace(/^\s*#?\s*\d+\s*[-–—:]\s*/,''); }catch(e){ return s; }
}

async function loadScreeningForBaby(babyId){
  try{
    const res = await fetch(`get_newborn_screening.php?baby_id=${encodeURIComponent(babyId)}`, { credentials: 'include' });
    if(!res.ok){ showToast('Failed loading screening', 'error'); return; }
    const j = await res.json();
    // Show the screening form for editing
    const formWrap = document.getElementById('screeningFormWrap');
    if(formWrap) formWrap.style.display = 'block';
    const babyIdField = document.getElementById('screeningBabyId');
    if(babyIdField) babyIdField.value = babyId;
    if(!j.success || !j.record){
      // clear form with null checks
      const elVitK = document.getElementById('chkVitK'); if(elVitK) elVitK.checked = false;
      const elHepaB = document.getElementById('chkHepaB'); if(elHepaB) elHepaB.checked = false;
      const elBCG = document.getElementById('chkBCG'); if(elBCG) elBCG.checked = false;
      const elNewbornScreening = document.getElementById('chkNewbornScreening'); if(elNewbornScreening) elNewbornScreening.checked = false;
      const elHearingTaken = document.getElementById('chkHearingTaken'); if(elHearingTaken) elHearingTaken.checked = false;
      const elHearingResult = document.getElementById('selHearingResult'); if(elHearingResult) elHearingResult.value = '';
      const elScreeningLastSaved = document.getElementById('screeningLastSaved'); if(elScreeningLastSaved) elScreeningLastSaved.textContent = '-';
      showToast('No screening record found for selected baby', 'info');
      return;
    }
    const r = j.record;
    const elVitK = document.getElementById('chkVitK'); if(elVitK) elVitK.checked = !!Number(r.vit_k);
    const elHepaB = document.getElementById('chkHepaB'); if(elHepaB) elHepaB.checked = !!Number(r.hepa_b);
    const elBCG = document.getElementById('chkBCG'); if(elBCG) elBCG.checked = !!Number(r.bcg);
    const elNewbornScreening = document.getElementById('chkNewbornScreening'); if(elNewbornScreening) elNewbornScreening.checked = !!Number(r.newborn_screening);
    const elHearingTaken = document.getElementById('chkHearingTaken'); if(elHearingTaken) elHearingTaken.checked = !!Number(r.hearing_taken);
    const elHearingResult = document.getElementById('selHearingResult'); if(elHearingResult) elHearingResult.value = r.hearing_result || '';
    const elScreeningLastSaved = document.getElementById('screeningLastSaved'); if(elScreeningLastSaved) elScreeningLastSaved.textContent = formatDateTimeToDisplay(r.updated_at || r.created_at || '');
    try{
      const wrap = document.getElementById('screeningFileLink');
      if(wrap){
        if(r.result_file_url){ wrap.innerHTML = `<a href="${escapeHtml(r.result_file_url)}" class="screening-file-link" data-file="${escapeHtml(r.result_file_url)}" target="_blank">View current file</a>`; }
        else { wrap.innerHTML = ''; }
      }
    }catch(e){ console.error('Error setting screening file link', e); }
    showToast('Screening loaded', 'success');
    // Update the Baby Name column in the screenings table for this baby (in case it was missing)
    try{
      const tr = document.querySelector('#newbornScreeningsTable tr[data-baby="' + babyId + '"]');
      const sel = document.getElementById('screeningNewbornSelect');
      const selName = sel && sel.options && sel.selectedIndex >= 0 ? stripLeadingIdLabel(sel.options[sel.selectedIndex].text || '') : '';
      const nameToUse = selName || stripLeadingIdLabel(r.child_name || r.baby_name || r.child || '');
      if(tr){ const td = tr.querySelector('td'); if(td) td.textContent = nameToUse; }
    }catch(e){}
  }catch(err){ console.error(err); showToast('Error loading screening', 'error'); }
}

document.getElementById('btnSaveScreening')?.addEventListener('click', async ()=>{
document.getElementById('btnCancelScreening')?.addEventListener('click', ()=>{
  const formWrap = document.getElementById('screeningFormWrap');
  if(formWrap) formWrap.style.display = 'none';
});
  const sel = document.getElementById('screeningNewbornSelect'); if(!sel) return;
  const babyId = sel.value; if(!babyId){ showToast('Select baby first', 'error'); return; }
  try{
    const fd = new FormData();
    fd.append('baby_id', babyId);
    fd.append('vit_k', document.getElementById('chkVitK').checked ? 1 : 0);
    fd.append('hepa_b', document.getElementById('chkHepaB').checked ? 1 : 0);
    fd.append('bcg', document.getElementById('chkBCG').checked ? 1 : 0);
    fd.append('newborn_screening', document.getElementById('chkNewbornScreening').checked ? 1 : 0);
    fd.append('hearing_taken', document.getElementById('chkHearingTaken').checked ? 1 : 0);
    fd.append('hearing_result', document.getElementById('selHearingResult').value || '');
    const fileEl = document.getElementById('screeningResultFile');
    if(fileEl && fileEl.files && fileEl.files.length) fd.append('result_file', fileEl.files[0]);

    const res = await fetch('save_newborn_screening.php', { method: 'POST', credentials: 'include', body: fd });
    const raw = await res.text().catch(()=>null);
    let j = null; try{ j = raw ? JSON.parse(raw) : null; } catch(e){ console.error('save_newborn_screening returned non-JSON', raw); showToast('Server error while saving screening', 'error'); return; }
    if(!j){ showToast('Empty response from server', 'error'); return; }
    if(j.success){
      showToast('Screening saved', 'success');
      document.getElementById('screeningLastSaved').textContent = formatDateTimeToDisplay(j.record && (j.record.updated_at || j.record.created_at) ? (j.record.updated_at || j.record.created_at) : new Date().toISOString());
      // show file link if returned
      try{ const wrap = document.getElementById('screeningFileLink'); if(wrap){ if(j.record && j.record.result_file_url) wrap.innerHTML = `<a href="${escapeHtml(j.record.result_file_url)}" class="screening-file-link" data-file="${escapeHtml(j.record.result_file_url)}" target="_blank">View current file</a>`; else wrap.innerHTML = ''; } }catch(e){}
      await loadNewbornScreenings();
    } else {
      showToast('Failed to save: ' + (j.message || 'server error'), 'error');
    }
  }catch(err){ console.error(err); showToast('Network error saving screening', 'error'); }
});

// Load and render newborn screening records into the table below the form.
async function loadNewbornScreenings(){
  const tbody = document.getElementById('newbornScreeningsTbody');
  if(!tbody) return;
  tbody.innerHTML = `<tr><td colspan="11" style="color:var(--muted);padding:20px;text-align:center">Loading screening records…</td></tr>`;

  // Bulk endpoint `get_newborn_screenings.php` may not exist on all installs.
  // Skip attempting a blind GET to that path to avoid 404 noise; instead
  // fall back to per-baby requests below which use the existing
  // `get_newborn_screening.php?baby_id=...` endpoint.

  // Fallback: iterate known newborns and request screening per-baby
  const ids = Object.keys(newbornsMap || {});
  if(!ids.length){
    tbody.innerHTML = `<tr><td colspan="11" style="color:var(--muted);padding:20px;text-align:center">No newborn records available.</td></tr>`;
    return;
  }

  const records = [];
  for(const id of ids){
    try{
      const r = await fetch(`get_newborn_screening.php?baby_id=${encodeURIComponent(id)}`, { credentials: 'include' });
      if(!r.ok) continue;
      const jr = await r.json();
      if(jr && jr.success && jr.record) records.push(jr.record);
    }catch(e){ /* ignore individual fetch errors */ }
  }

  if(records.length === 0){
    tbody.innerHTML = `<tr><td colspan="11" style="color:var(--muted);padding:20px;text-align:center">No screening records found.</td></tr>`;
    return;
  }
  renderScreenings(records);
}

function renderScreenings(records){
  const tbody = document.getElementById('newbornScreeningsTbody');
  if(!tbody) return;
  // try to prefer the label used in the select dropdown when available
  const sel = document.getElementById('screeningNewbornSelect');
  const rows = records.map(r => {
  const babyId = r.baby_id || r.newborn_id || r.newborn_code || '';
  let babyName = r.child_name || r.baby_name || r.child || '';
  // determine mother/patient name: prefer record field, then newbornsMap -> patientsMap, then newborn record's patient_name
  let motherName = r.patient_name || '';
  try{
    if(!motherName && babyId && typeof newbornsMap !== 'undefined' && newbornsMap && newbornsMap[babyId]){
      const nb = newbornsMap[babyId];
      const pid = nb.patient_user_id || nb.patient_id || null;
      if(pid && typeof patientsMap !== 'undefined' && patientsMap && patientsMap[pid]){
        motherName = patientsMap[pid].name || patientsMap[pid].patient_name || '';
      }
      if(!motherName) motherName = nb.patient_name || nb.mother_name || '';
    }
  }catch(e){}
  try{
    if(sel && babyId){ const opt = sel.querySelector(`option[value="${babyId}"]`); if(opt && opt.textContent) babyName = stripLeadingIdLabel(opt.textContent); }
  }catch(e){ /* ignore selector issues */ }
    const vitk = r.vit_k ? 'Yes' : 'No';
    const hepa = r.hepa_b ? 'Yes' : 'No';
    const bcg = r.bcg ? 'Yes' : 'No';
    const nbs = r.newborn_screening ? 'Yes' : 'No';
    const hearingTaken = r.hearing_taken ? 'Yes' : 'No';
    const hearingResult = r.hearing_result || '-';
    const resultFile = r.result_file_url || '';
    const lastSaved = formatDateTimeToDisplay(r.updated_at || r.created_at || '');
    const loadBtn = `<button class="btn" data-action="load-screening" data-baby="${escapeHtml(babyId)}">Load</button>`;
    return `<tr data-baby="${escapeHtml(babyId)}">
      <td>${escapeHtml(babyName)}</td>
      <td>${escapeHtml(motherName || '-')}</td>
      <td>${escapeHtml(vitk)}</td>
      <td>${escapeHtml(hepa)}</td>
      <td>${escapeHtml(bcg)}</td>
      <td>${escapeHtml(nbs)}</td>
      <td>${escapeHtml(hearingTaken)}</td>
      <td>${escapeHtml(hearingResult)}</td>
      <td>${resultFile ? `<a href="${escapeHtml(resultFile)}" class="screening-file-link" data-file="${escapeHtml(resultFile)}" target="_blank">View</a>` : '-'}</td>
      <td>${escapeHtml(lastSaved)}</td>
      <td style="white-space:nowrap">${loadBtn}</td>
    </tr>`;
  }).join('');
  tbody.innerHTML = rows;

  // wire actions
  document.querySelectorAll('#newbornScreeningsTable button[data-action="load-screening"]').forEach(b => {
    b.addEventListener('click', async (e) => {
      const baby = e.currentTarget.dataset.baby;
      const sel = document.getElementById('screeningNewbornSelect'); if(sel){ sel.value = baby; }
      await loadScreeningForBaby(baby);
    });
  });
  // when the screening select changes, update the Baby Name cell in the screenings table
  try{
    const sel = document.getElementById('screeningNewbornSelect');
    if(sel){
      // helper to safely update the Baby Name cell given baby id
      function updateBabyNameInTable(baby, name){
        if(!baby) return;
        try{
          // use CSS.escape when available to safely build selector
          let tr = null;
          if(window.CSS && typeof CSS.escape === 'function'){
            tr = document.querySelector('#newbornScreeningsTable tr[data-baby="' + CSS.escape(baby) + '"]'.replace(/' +/g,''));
          }
          if(!tr){
            // fallback: loop rows and compare dataset
            document.querySelectorAll('#newbornScreeningsTable tr[data-baby]').forEach(r=>{ if(r.dataset && String(r.dataset.baby) === String(baby)) tr = r; });
          }
          if(tr){ const td = tr.querySelector('td'); if(td) td.textContent = name || td.textContent; }
        }catch(e){ /* ignore */ }
      }

      sel.addEventListener('change', function(){
        try{
          const baby = this.value;
          const raw = this.options && this.options[this.selectedIndex] ? this.options[this.selectedIndex].text : '';
          const name = stripLeadingIdLabel(raw);
          updateBabyNameInTable(baby, name);
        }catch(e){ /* ignore */ }
      });
    }
  }catch(e){}
}

document.getElementById('btnRefreshScreenings')?.addEventListener('click', ()=> loadNewbornScreenings());


/* Select a patient to prefill the Medical Record form */
function selectPatientForMedical(userId, row){
  const p = patientsMap[userId];
  if(!p){ console.warn('Patient not found for selection', userId); return; }
  // ensure medical form is visible
  const formWrap = document.getElementById('medicalForm');
  if(formWrap) formWrap.style.display = 'block';

  // set hidden id and fill fields if present
  const idField = document.getElementById('medical_patient_user_id');
  const nameField = document.getElementById('medical_patient_name');
  const phoneField = document.getElementById('medical_cellphone');
  const ageField = document.getElementById('medical_age');
  if(idField) idField.value = userId;
  if(nameField) nameField.value = p.name || p.patient_name || p.full_name || '';
  if(phoneField) phoneField.value = p.mobile_number || p.cellphone || p.mobile || '';
  if(ageField) ageField.value = p.age || '';

  // highlight selected row
  try{
    document.querySelectorAll('#patientsTable tbody tr').forEach(r=> r.style.background = '');
    if(row) row.style.background = 'rgba(16,124,189,0.06)';
  }catch(e){}

  // update selected patient banner
  const banner = document.getElementById('selectedPatientBanner');
  const bannerName = document.getElementById('selectedPatientName');
  if(banner && bannerName){
    bannerName.textContent = p.name || p.patient_name || p.full_name || (`#${userId}`);
    banner.style.display = 'block';
  }
  // ensure any previous edit state is cleared (we are creating a new record for this patient)
  const recId = document.getElementById('medical_record_id'); if(recId) recId.value = '';
  const saveBtn = document.getElementById('saveMedicalBtn'); if(saveBtn) saveBtn.textContent = 'Save Medical Record';
}

/* ---------- Medical Records ---------- */
document.getElementById('newMedicalBtn')?.addEventListener('click', ()=> {
  document.getElementById('medicalForm').style.display = 'block';
});
document.getElementById('cancelMedicalBtn')?.addEventListener('click', ()=> {
  document.getElementById('medicalForm').style.display = 'none';
  // clear selection banner when form cancelled
  const banner = document.getElementById('selectedPatientBanner'); if(banner) banner.style.display = 'none';
  // reset edit state
  const recId = document.getElementById('medical_record_id'); if(recId) recId.value = '';
  const saveBtn = document.getElementById('saveMedicalBtn'); if(saveBtn) saveBtn.textContent = 'Save Medical Record';
});
document.getElementById('saveMedicalBtn')?.addEventListener('click', async ()=>{
  const form = document.getElementById('formMedical');
  const data = Object.fromEntries(new FormData(form).entries());
  // require a selected patient to avoid orphan records
  const selectedId = document.getElementById('medical_patient_user_id')?.value || '';
  if(!selectedId){ alert('Please select a patient from the Patients list before saving a medical record.'); return; }
  try {
    const res = await fetch('save_medical_record.php', {
      method:'POST', credentials:'same-origin',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify(data)
    });
    const j = await res.json();
    if(j.success){
      form.reset();
      // clear edit id and reset save button text
      const recId = document.getElementById('medical_record_id'); if(recId) recId.value = '';
      const saveBtn = document.getElementById('saveMedicalBtn'); if(saveBtn) saveBtn.textContent = 'Save Medical Record';
      document.getElementById('medicalForm').style.display = 'none';
      const banner = document.getElementById('selectedPatientBanner'); if(banner) banner.style.display = 'none';
      await loadMedicalRecords();
    } else alert('Save failed: ' + (j.message||'server error'));
  } catch(err){ console.error(err); alert('Network error'); }
});

async function loadMedicalRecords(){
  const tbody = document.querySelector('#medicalTable tbody');
  tbody.innerHTML = `<tr><td colspan="14" style="color:var(--muted);padding:20px;text-align:center">Loading medical records…</td></tr>`;
  try {
    const res = await fetch('get_medical_records.php', { credentials: 'same-origin' });
    const j = await res.json();
    if(!j.success || !Array.isArray(j.records)) {
      tbody.innerHTML = `<tr><td colspan="14" style="color:var(--muted);padding:20px;text-align:center">No medical records.</td></tr>`;
      return;
    }
    // store records in a map for quick lookup by id when editing
    const medicalRecordsMap = {};
    tbody.innerHTML = j.records.map(r=>{
      medicalRecordsMap[r.id] = r;
      const editBtn = `<button class="btn" data-action="edit" data-id="${escapeHtml(r.id||'')}">Edit</button>`;
      const lmpTxt = formatDateToDisplay(r.lmp || '');
      const eddTxt = formatDateToDisplay(r.edd || '');
      const rawResult = r.result || r.result_status || r.result_text || '';
      let resultTxt = '-';
      if(rawResult){ const rr = String(rawResult).toLowerCase(); resultTxt = rr === 'normal' ? 'Normal' : (rr === 'abnormal' ? 'Abnormal' : escapeHtml(rawResult)); }
      // Table columns: Patient, Cellphone, OB Score, LMP, EDD, BP, Weight, Pulse, Resp. Rate, Fetal Heart Tone, Gravida, Para, Result, Action (14 columns)
      return `<tr data-id="${escapeHtml(r.id||'')}">
        <td>${escapeHtml(r.patient_name||'')}</td>
        <td>${escapeHtml(r.cellphone||'')}</td>
        <td>${escapeHtml(r.ob_score||'')}</td>
        <td>${escapeHtml(lmpTxt)}</td>
        <td>${escapeHtml(eddTxt)}</td>
        <td>${escapeHtml(r.blood_pressure||'')}</td>
        <td>${escapeHtml(r.weight||'')}</td>
        <td>${escapeHtml(r.pulse||'')}</td>
        <td>${escapeHtml(r.respiratory_rate||'')}</td>
        <td>${escapeHtml(r.fht||'')}</td>
        <td>${escapeHtml(r.gravida||'')}</td>
        <td>${escapeHtml(r.para||'')}</td>
        <td>${escapeHtml(resultTxt)}</td>
        <td style="white-space:nowrap">${editBtn}</td>
      </tr>`;
    }).join('');

    // wire edit buttons (use medicalRecordsMap closure)
    document.querySelectorAll('#medicalTable button[data-action="edit"]').forEach(btn=>{
      btn.addEventListener('click', (e)=>{
        const id = e.currentTarget.dataset.id;
        const rec = medicalRecordsMap[id];
        if(!rec){ alert('Record not found'); return; }
        populateMedicalForm(rec);
      });
    });
  } catch(err){
    console.error(err);
    tbody.innerHTML = `<tr><td colspan="14" style="color:var(--muted);padding:20px;text-align:center">Failed to load medical records.</td></tr>`;
  }
}

/* Load patients who have upcoming appointments so midwife can quickly select them for medical records */
async function loadMedicalPatientsFromAppointments(){
  const tbody = document.querySelector('#medicalPatientsTable tbody');
  if(!tbody) return;
  tbody.innerHTML = `<tr><td colspan="3" style="color:var(--muted);padding:10px;text-align:center">Loading patients with appointments…</td></tr>`;
  try{
    const res = await fetch('get_manage_appointments.php', { credentials: 'include' });
    if(!res.ok){ tbody.innerHTML = `<tr><td colspan="4" style="color:var(--muted);padding:10px;text-align:center">Failed loading appointments.</td></tr>`; return; }
    const j = await res.json();
    if(!j.success || !Array.isArray(j.appointments)) { tbody.innerHTML = `<tr><td colspan="4" style="color:var(--muted);padding:10px;text-align:center">No appointments found.</td></tr>`; return; }

    // Build unique patients map by id (if present) or by phone+name
    const seen = {};
    const patients = [];
    j.appointments.forEach(a => {
      const pid = a.patient_user_id || a.user_id || a.patient_id || a.patient_user || null;
      const name = a.patient_name || a.name || (a.patient && a.patient.name) || '';
      const phone = a.mobile_number || a.cellphone || (a.patient && (a.patient.mobile_number||a.patient.cellphone)) || '';
      const age = a.age || (a.patient && a.patient.age) || '';
      const apptDate = a.date || a.appointment_date || '';
      const key = pid ? `id:${pid}` : (`name:${name}|phone:${phone}`);
      if(seen[key]) return; seen[key] = true;
      patients.push({ id: pid, name, phone, age, apptDate, raw: a });
    });

    if(patients.length === 0){ tbody.innerHTML = `<tr><td colspan="3" style="color:var(--muted);padding:10px;text-align:center">No patients with appointments.</td></tr>`; return; }

    tbody.innerHTML = patients.map(p=>{
      const apptShort = p.apptDate ? formatDateToDisplay(p.apptDate) : '';
      return `<tr data-user="${escapeHtml(p.id||'')}">
        <td>${escapeHtml(p.name||'')}</td>
        <td>${escapeHtml(p.phone||'')}</td>
        <td>${escapeHtml(apptShort)}</td>
      </tr>`;
    }).join('');

    // Wire click handlers to select the patient for medical form
    document.querySelectorAll('#medicalPatientsTable tbody tr[data-user], #medicalPatientsTable tbody tr').forEach(row=>{
      row.addEventListener('click', ()=>{
        const uid = row.dataset.user || '';
        // if we have a user id that exists in patientsMap, reuse selectPatientForMedical
        if(uid && patientsMap[uid]){ selectPatientForMedical(uid, row); return; }
        // otherwise, construct a small object from the row cells
        const cells = row.querySelectorAll('td');
        const rec = {
          patient_user_id: uid || null,
          patient_name: (cells[0] && cells[0].textContent.trim()) || '',
          cellphone: (cells[1] && cells[1].textContent.trim()) || ''
        };
        selectAppointmentPatientForMedical(rec, row);
      });
    });

  } catch(err){ console.error('Failed loading appointment patients', err); tbody.innerHTML = `<tr><td colspan="3" style="color:var(--muted);padding:10px;text-align:center">Failed to load.</td></tr>`; }
}

/* When an appointment-only patient is selected (no full patient_details), prefill the medical form with available info */
function selectAppointmentPatientForMedical(p, row){
  const formWrap = document.getElementById('medicalForm'); if(formWrap) formWrap.style.display = 'block';
  if(document.getElementById('medical_patient_user_id')) document.getElementById('medical_patient_user_id').value = p.patient_user_id || '';
  if(document.getElementById('medical_patient_name')) document.getElementById('medical_patient_name').value = p.patient_name || '';
  if(document.getElementById('medical_cellphone')) document.getElementById('medical_cellphone').value = p.cellphone || '';
  // highlight selected row
  try{ document.querySelectorAll('#medicalPatientsTable tbody tr').forEach(r=> r.style.background = ''); if(row) row.style.background = 'rgba(16,124,189,0.06)'; }catch(e){}
  // show selected banner
  const banner = document.getElementById('selectedPatientBanner'); const bannerName = document.getElementById('selectedPatientName');
  if(banner && bannerName){ bannerName.textContent = p.patient_name || '#'+(p.patient_user_id||''); banner.style.display = 'block'; }
  // clear edit state (we're creating a new record)
  const recId = document.getElementById('medical_record_id'); if(recId) recId.value = '';
  const saveBtn = document.getElementById('saveMedicalBtn'); if(saveBtn) saveBtn.textContent = 'Save Medical Record';
}

/* Fill the medical form with an existing record for editing */
function populateMedicalForm(rec){
  // ensure form visible
  const formWrap = document.getElementById('medicalForm'); if(formWrap) formWrap.style.display = 'block';
  // set record id
  document.getElementById('medical_record_id').value = rec.id || '';
  // set patient id if available
  if(rec.patient_user_id) document.getElementById('medical_patient_user_id').value = rec.patient_user_id;
  // fill common fields
  document.getElementById('medical_patient_name').value = rec.patient_name || '';
  document.getElementById('medical_cellphone').value = rec.cellphone || '';
  document.getElementById('medical_age').value = rec.age || '';
  // set result select if present
  try{ const resEl = document.querySelector('#medical_result'); if(resEl) resEl.value = rec.result || rec.result_status || ''; }catch(e){}
  // other fields in the form (names must match)
  const names = ['ob_score','lmp','edd','gestation_age','blood_pressure','weight','pulse','respiratory_rate','fht','gravida','para'];
  names.forEach(n=>{ const el = document.querySelector(`[name="${n}"]`); if(el) el.value = rec[n] || rec[n]===0 ? rec[n] : (rec[n] || ''); });

  // show selected banner
  const banner = document.getElementById('selectedPatientBanner');
  const bannerName = document.getElementById('selectedPatientName');
  if(banner && bannerName){ bannerName.textContent = rec.patient_name || '#'+(rec.patient_user_id||rec.id); banner.style.display = 'block'; }

  // change save button to Update
  const saveBtn = document.getElementById('saveMedicalBtn'); if(saveBtn) saveBtn.textContent = 'Update Medical Record';
}

/* ---------- Prescriptions ---------- */
document.getElementById('newPrescriptionBtn')?.addEventListener('click', ()=> {
  // ensure patient select is populated when opening the prescription form
  try { populateNewbornPatientSelect(); } catch(e){ console.error('Failed populating patients for prescriptions', e); }
  // clear any edit state
  const idf = document.getElementById('prescription_id'); if(idf) idf.value = '';
  const form = document.getElementById('formPrescription'); if(form) form.reset();
  const saveBtn = document.getElementById('savePrescriptionBtn'); if(saveBtn) saveBtn.textContent = 'Save Prescription';
  document.getElementById('prescriptionForm').style.display = 'block';
});
document.getElementById('cancelPrescriptionBtn')?.addEventListener('click', ()=> {
  document.getElementById('prescriptionForm').style.display = 'none';
});
document.getElementById('savePrescriptionBtn')?.addEventListener('click', async ()=>{
  const form = document.getElementById('formPrescription');
  // require selecting a patient from the list so prescriptions are linked to the patient account
  const currentPatient = form.querySelector('[name="patient_user_id"]')?.value;
  if(!currentPatient){ alert('Please select a patient from the dropdown so the prescription is linked to their account.'); return; }

  try{
    // use FormData so file uploads are supported
    const fd = new FormData(form);
    // attach e-signature drawn on the canvas (if any) as 'signature' file
    try{
      if(window.__prescriptionSignatureToBlob){
        const blob = await new Promise(resolve => window.__prescriptionSignatureToBlob(resolve));
        if(blob && blob.size > 64) fd.append('signature', blob, 'signature.png');
      } else {
        const canvas = document.getElementById('prescriptionSignatureCanvas');
        if(canvas && typeof canvas.toBlob === 'function'){
          const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
          if(blob && blob.size > 64) fd.append('signature', blob, 'signature.png');
        }
      }
    }catch(sigErr){ console.error('Signature capture error', sigErr); }

    const res = await fetch('save_prescription.php', { method: 'POST', credentials: 'same-origin', body: fd });
    const rawText = await res.text().catch(()=>null);
    let j = null;
    try{ j = rawText ? JSON.parse(rawText) : null; } catch(parseErr){ console.error('save_prescription.php returned non-JSON response', rawText); alert('Server error while saving prescription. See console for details.'); return; }
    if(!j){ alert('Empty response from server. See console for details.'); return; }
    if(j.success){
      form.reset();
      // clear edit id and reset label
      const idf = document.getElementById('prescription_id'); if(idf) idf.value = '';
      const saveBtn = document.getElementById('savePrescriptionBtn'); if(saveBtn) saveBtn.textContent = 'Save Prescription';
      document.getElementById('prescriptionForm').style.display = 'none';
      await loadPrescriptions();
    } else {
      alert('Save failed: ' + (j.message||'server error'));
    }
  } catch(err){ console.error(err); alert('Network error'); }
});

async function loadPrescriptions(){
  const tbody = document.querySelector('#prescriptionsTable tbody');
  tbody.innerHTML = `<tr><td colspan="6" style="color:var(--muted);padding:20px;text-align:center">Loading prescriptions…</td></tr>`;
  try {
    const res = await fetch('get_prescriptions.php', { credentials: 'same-origin' });
    if(!res.ok){ const txt = await res.text().catch(()=>'(no body)'); console.error('get_prescriptions.php error', res.status, txt); tbody.innerHTML = `<tr><td colspan="5" style="color:var(--muted);padding:20px;text-align:center">Failed to load prescriptions.</td></tr>`; return; }
    let j;
    try { j = await res.json(); } catch(parseErr){ const txt = await res.text().catch(()=>'(no body)'); console.error('Failed parsing JSON from get_prescriptions.php', parseErr, txt); tbody.innerHTML = `<tr><td colspan="5" style="color:var(--muted);padding:20px;text-align:center">No prescriptions.</td></tr>`; return; }
    if(!j.success || !Array.isArray(j.prescriptions)) {
      tbody.innerHTML = `<tr><td colspan="6" style="color:var(--muted);padding:20px;text-align:center">No prescriptions.</td></tr>`;
      return;
    }

    // map for quick lookup when editing
    const presMap = {};
    tbody.innerHTML = j.prescriptions.map(p=>{
      const id = p.id || '';
      presMap[id] = p;
      const dateDisplay = formatDateToDisplay(p.date || '');
      const fileLink = p.file_url ? `<a href="${escapeHtml(p.file_url)}" class="prescription-file-link" data-file="${escapeHtml(p.file_url)}" target="_blank">View</a>` : '';
      // prefer explicit prescriber name fields; if the value is a numeric id, treat as missing so modal falls back to header name
      const rawProvider = p.prescriber_name || p.provider_name || p.created_by_name || p.created_by || p.doctor_name || p.midwife_name || p.provider || '';
      const providerValue = (/^\d+$/.test(String(rawProvider).trim())) ? '' : (rawProvider || '');
      const sigLink = p.signature_url ? `<a href="${escapeHtml(p.signature_url)}" class="prescription-file-link" data-file="${escapeHtml(p.signature_url)}" data-id="${escapeHtml(id)}" data-patient="${escapeHtml(p.patient_name||'')}" data-drugs="${escapeHtml(p.drugs||'')}" data-instruction="${escapeHtml(p.instruction||'')}" data-date="${escapeHtml(p.date||'')}" data-provider="${escapeHtml(providerValue)}" target="_blank" style="margin-left:8px">View</a>` : '';
      const editBtn = `<button class="btn" data-action="edit-prescription" data-id="${escapeHtml(id)}">Edit</button>`;
      return `<tr data-id="${escapeHtml(id)}">
        <td>${escapeHtml(p.patient_name||'')}</td>
        
        <td>${fileLink}${sigLink}</td>
        <td>${escapeHtml(dateDisplay)}</td>
        <td style="white-space:nowrap">${editBtn}</td>
      </tr>`;
    }).join('');

    // wire edit buttons
    document.querySelectorAll('#prescriptionsTable button[data-action="edit-prescription"]').forEach(btn=>{
      btn.addEventListener('click', (e)=>{
        const id = e.currentTarget.dataset.id;
        const rec = presMap[id];
        if(!rec){ alert('Record not found'); return; }
        populatePrescriptionForm(rec);
      });
    });

  } catch(err){
    console.error(err);
    tbody.innerHTML = `<tr><td colspan="5" style="color:var(--muted);padding:20px;text-align:center">Failed to load prescriptions.</td></tr>`;
  }
}

/* Populate prescription form for editing */
function populatePrescriptionForm(rec){
  const wrap = document.getElementById('prescriptionForm'); if(wrap) wrap.style.display = 'block';
  const idField = document.getElementById('prescription_id'); if(idField) idField.value = rec.id || '';
  // set patient select and name
  const sel = document.getElementById('prescriptionPatientSelect');
  const pname = document.getElementById('prescriptionPatientName');
  // ensure patient select is populated (safe) then set the value
  try { populateNewbornPatientSelect(); } catch(e){}
  // small delay to let populateNewbornPatientSelect attach options
  setTimeout(()=>{
    if(rec.patient_user_id && sel) sel.value = rec.patient_user_id;
    if(pname) pname.value = rec.patient_name || (patientsMap[rec.patient_user_id] ? patientsMap[rec.patient_user_id].name : '');
  }, 150);
  // fill other fields
  const setVal = (name, val) => { const el = document.querySelector(`#formPrescription [name="${name}"]`); if(el) el.value = val || ''; };
  setVal('instruction', rec.instruction || '');
  setVal('drugs', rec.drugs || '');
  // date input expects YYYY-MM-DD
  setVal('date', rec.date || '');
  // show existing file link if present
  try{
    const fileLinkWrap = document.getElementById('prescriptionFileLink');
    if(fileLinkWrap){
      if(rec.file_url){ fileLinkWrap.innerHTML = `<a href="${escapeHtml(rec.file_url)}" target="_blank">View current file</a>`; }
      else { fileLinkWrap.innerHTML = ''; }
    }
  }catch(e){ console.error('Error setting prescription file link', e); }
  const saveBtn = document.getElementById('savePrescriptionBtn'); if(saveBtn) saveBtn.textContent = 'Update Prescription';
}

// Wire file input buttons for prescription file and signature
(function(){
  const fileInput = document.getElementById('prescriptionFile');
  const fileLabel = document.getElementById('prescriptionFileName');
  const fileBtn = document.getElementById('prescriptionFileBtn');
  if(fileBtn && fileInput){ fileBtn.addEventListener('click', (e)=>{ e.preventDefault(); if(fileInput.disabled) return; fileInput.click(); }); }
  if(fileInput && fileLabel){ fileInput.addEventListener('change', function(){ const f = this.files && this.files[0]; fileLabel.textContent = f ? f.name : 'No file chosen'; }); }

  // Initialize on-page signature canvas (replaces file-upload for prescription signature)
  (function initPrescriptionSignature(){
    const canvas = document.getElementById('prescriptionSignatureCanvas');
    const clearBtn = document.getElementById('prescriptionSigClearBtn');
    const undoBtn = document.getElementById('prescriptionSigUndoBtn');
    const statusEl = document.getElementById('prescriptionSignatureStatus');
    const hiddenData = document.getElementById('prescriptionSignatureData');
    if(!canvas) return;
    const ctx = canvas.getContext('2d');
    const ratio = window.devicePixelRatio || 1;
    const width = canvas.width;
    const height = canvas.height;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.scale(ratio, ratio);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = '#000';

    let drawing = false;
    let currentPath = null;
    const paths = [];

    function setStatus(){
      const blank = isCanvasBlank();
      if(statusEl) statusEl.textContent = blank ? 'No signature' : 'Signed';
      if(hiddenData) hiddenData.value = blank ? '' : '1';
    }

    function isCanvasBlank(){
      try{
        const img = ctx.getImageData(0,0,canvas.width/ratio, canvas.height/ratio);
        const d = img.data;
        for(let i=3;i<d.length;i+=4){ if(d[i] !== 0) return false; }
        return true;
      }catch(e){ return false; }
    }

    function drawPath(path){
      if(!path || !path.length) return;
      ctx.beginPath();
      ctx.moveTo(path[0].x, path[0].y);
      for(let i=1;i<path.length;i++){ ctx.lineTo(path[i].x, path[i].y); }
      ctx.stroke();
    }

    function redraw(){ ctx.clearRect(0,0,canvas.width/ratio, canvas.height/ratio); for(const p of paths) drawPath(p); setStatus(); }

    canvas.addEventListener('pointerdown', function(e){ e.preventDefault(); drawing = true; canvas.setPointerCapture(e.pointerId); const rect = canvas.getBoundingClientRect(); const x = (e.clientX - rect.left); const y = (e.clientY - rect.top); currentPath = [{x,y}]; });
    canvas.addEventListener('pointermove', function(e){ if(!drawing || !currentPath) return; const rect = canvas.getBoundingClientRect(); const x = (e.clientX - rect.left); const y = (e.clientY - rect.top); currentPath.push({x,y}); const a = currentPath; const la = a.length; if(la >= 2){ ctx.beginPath(); ctx.moveTo(a[la-2].x, a[la-2].y); ctx.lineTo(a[la-1].x, a[la-1].y); ctx.stroke(); } });
    function endStroke(e){ if(!drawing) return; drawing = false; try{ canvas.releasePointerCapture && canvas.releasePointerCapture(e && e.pointerId); }catch(_){ } if(currentPath && currentPath.length){ paths.push(currentPath); } currentPath = null; setStatus(); }
    canvas.addEventListener('pointerup', endStroke); canvas.addEventListener('pointercancel', endStroke);

    if(clearBtn) clearBtn.addEventListener('click', function(e){ e.preventDefault(); paths.length = 0; redraw(); });
    if(undoBtn) undoBtn.addEventListener('click', function(e){ e.preventDefault(); paths.pop(); redraw(); });

    window.__prescriptionSignatureCanvas = canvas;
    window.__prescriptionSignatureIsBlank = isCanvasBlank;
    window.__prescriptionSignatureToBlob = function(cb){ if(isCanvasBlank()){ cb(null); return; } canvas.toBlob(function(b){ cb(b); }, 'image/png'); };
    setStatus();
  })();
})();

/* ---------- Patients ---------- */
async function loadPatients(){
  const tbody = document.querySelector('#patientsTable tbody');
  tbody.innerHTML = `<tr><td colspan="6" style="color:var(--muted);padding:20px;text-align:center">Loading patients…</td></tr>`;
  try{
    const res = await fetch('get_patients.php', { credentials: 'include' });
    if(!res.ok){ const body = await res.text().catch(()=>'(no body)'); console.error('get_patients.php error', res.status, res.statusText, body); tbody.innerHTML = `<tr><td colspan="6" style="color:var(--muted);padding:20px;text-align:center">Failed to load patients.</td></tr>`; return; }
    const j = await res.json();
    if(!j.success || !Array.isArray(j.patients)) { tbody.innerHTML = `<tr><td colspan="6" style="color:var(--muted);padding:20px;text-align:center">No patients found.</td></tr>`; return; }

    // Filter out patients that do not have any name (so rows with blank names are removed)
    const visiblePatients = (j.patients || []).filter(p => {
      // helper to treat null/undefined/'null'/'undefined' and whitespace as blank
      const isBlank = (v) => {
        if (v === null || v === undefined) return true;
        const s = String(v).trim();
        if (!s) return true;
        const low = s.toLowerCase();
        if (low === 'null' || low === 'undefined') return true;
        return false;
      };

      const nameCandidate = (p.name || p.patient_name || p.full_name || p.fullName);
      const emailCandidate = (p.email || p.user_email || p.email_address);
      const mobileCandidate = (p.mobile_number || p.cellphone || p.mobile);
      const addressCandidate = (p.address || p.addr || p.location);

      // Exclude rows that have no meaningful data (all key display fields are blank)
      const allBlank = isBlank(nameCandidate) && isBlank(emailCandidate) && isBlank(mobileCandidate) && isBlank(addressCandidate);
      return !allBlank;
    });
    if (!visiblePatients.length) {
      tbody.innerHTML = `<tr><td colspan="6" style="color:var(--muted);padding:20px;text-align:center">No patients found.</td></tr>`;
    } else {
      tbody.innerHTML = visiblePatients.map(p=>{
        const id = escapeHtml(p.user_id || p.id || '');
        const displayName = escapeHtml(p.name || p.patient_name || p.full_name || p.fullName || ('#' + (p.user_id || p.id || '')));
        return `<tr data-user="${id}">
          <td>${displayName}</td>
          <td>${escapeHtml(p.age||'')}</td>
          <td>${escapeHtml(p.mobile_number||'')}</td>
          <td>${escapeHtml(p.email||'')}</td>
          <td>${escapeHtml(p.address||'')}</td>
          <td><button class="btn btn-view" data-action="view-patient" data-user="${id}">View patient details</button></td>
        </tr>`;
      }).join('');
    }

    // wire buttons — open patient details modal
    document.querySelectorAll('#patientsTable button[data-action="view-patient"]').forEach(btn=>{
      btn.addEventListener('click', (e)=>{
        const userId = e.currentTarget.dataset.user;
        openPatientInfoModal(userId);
      });
    });

    // store patients into patientsMap so other panels (medical/newborn) can reuse
    j.patients.forEach(p => {
      const id = p.user_id || p.id || p.userId;
      if(id == null) return;
      patientsMap[id] = p;
    });

    // clicking a table row (not a button) selects that patient for the medical form
    document.querySelectorAll('#patientsTable tbody tr[data-user]').forEach(row=>{
      row.addEventListener('click', (e)=>{
        if(e.target.closest('button')) return; // ignore clicks on the action button
        const userId = row.dataset.user;
        selectPatientForMedical(userId, row);
      });
    });

  } catch(err){ console.error('Failed loading patients', err); tbody.innerHTML = `<tr><td colspan="6" style="color:var(--muted);padding:20px;text-align:center">Failed to load patients.</td></tr>`; }
}

// Patients sidebar search: filter rows in #patientsTable by name/mobile/email/address
(function(){
  const input = document.getElementById('patientSearch');
  if(!input) return;

  function debounce(fn, wait){ let t; return function(...a){ clearTimeout(t); t = setTimeout(()=>fn.apply(this,a), wait); }; }

  function applyFilter(){
    try{
      const q = (input.value||'').trim().toLowerCase();
      const tbody = document.querySelector('#patientsTable tbody'); if(!tbody) return;
      const rows = tbody.querySelectorAll('tr');
      rows.forEach(tr=>{
        const firstTd = tr.querySelector('td');
        if(firstTd && firstTd.hasAttribute('colspan')){ tr.style.display = q ? 'none' : ''; return; }
        const txt = (tr.textContent || '').replace(/\s+/g,' ').toLowerCase();
        tr.style.display = q ? (txt.indexOf(q) !== -1 ? '' : 'none') : '';
      });
    }catch(e){ console.error('Patient search filter error', e); }
  }

  const debounced = debounce(applyFilter, 240);
  input.addEventListener('input', debounced);
  document.getElementById('patientSearchClear')?.addEventListener('click', ()=>{ input.value = ''; applyFilter(); input.focus(); });

  // Re-apply filter whenever the patients table body changes (e.g., after loadPatients)
  const tbody = document.querySelector('#patientsTable tbody');
  if(tbody && window.MutationObserver){
    const mo = new MutationObserver(debounce(()=>{ try{ applyFilter(); }catch(e){} }, 120));
    mo.observe(tbody, { childList:true, subtree:true });
  }

  // on Enter, focus the first visible action button in the filtered patients list
  input.addEventListener('keydown', function(e){
    if(e.key === 'Enter'){
      e.preventDefault();
      const tbody = document.querySelector('#patientsTable tbody'); if(!tbody) return;
      const rows = Array.from(tbody.querySelectorAll('tr')).filter(r=> r.style.display !== 'none');
      if(rows.length){
        const btn = rows[0].querySelector('button[data-action="view-patient"]') || rows[0].querySelector('button');
        if(btn) btn.focus();
      }
    }
  });
})();


/* Inventory moved to clerk_portal.php — JS removed from this file to avoid duplication.
   Canonical inventory UI and handlers now live in clerk_portal.php. */

async function loadLabResults(){
// Populate the lab upload select with patients (from patient DB) rather than appointments
async function populateLabAppointments(){
  const sel = document.getElementById('labAppointmentSelect');
  if(!sel) return;
  sel.innerHTML = '<option value="">-- choose patient --</option>';
  try{
    const res = await fetch('get_patients.php', { credentials: 'include' });
    if(!res.ok){ console.error('get_patients.php failed', res.status); return; }
    const j = await res.json();
    if(!j.success || !Array.isArray(j.patients)) return;

    j.patients.forEach(p=>{
      const pid = p.user_id || p.id || '';
      const patientName = p.name || p.patient_name || p.full_name || ('#' + pid);
      const opt = document.createElement('option');
      opt.value = pid;
      opt.textContent = `${patientName}${p.mobile_number ? ' — ' + p.mobile_number : ''}`;
      opt.dataset.patientUserId = pid;
      opt.dataset.patientName = patientName;
      sel.appendChild(opt);
    });

    sel.addEventListener('change', ()=>{
      const v = sel.value;
      const opt = sel.options[sel.selectedIndex];
      // when selecting a patient, clear appointment_id (we'll populate appointment choices)
      const apptEl = document.getElementById('lab_appointment_id'); if(apptEl) apptEl.value = '';
      document.getElementById('lab_patient_user_id').value = opt ? (opt.dataset.patientUserId || '') : '';
      document.getElementById('lab_patient_name').value = opt ? (opt.dataset.patientName || '') : '';
      // populate appointments for this patient into the appointment select
      try{ populateAppointmentsForPatient(opt ? (opt.dataset.patientUserId || '') : ''); }catch(e){ console.error('populateAppointmentsForPatient failed', e); }
    });
  } catch(err){ console.error('Failed to populate patients for lab upload', err); }
}

// Populate appointments for a selected patient into the lab appointment select
async function populateAppointmentsForPatient(patientId){
  const sel = document.getElementById('labAppointmentForPatientSelect');
  if(!sel) return;
  // reset
  sel.innerHTML = '<option value="">-- choose appointment --</option>';
  if(!patientId) return;
  try{
    // load existing uploaded results so we can skip appointments that already have results
    let uploadedApptIds = new Set();
    try{
      const resExisting = await fetch('get_results_upload.php', { credentials: 'include' });
      if(resExisting && resExisting.ok){
        const jr = await resExisting.json().catch(()=>null);
        const existing = Array.isArray(jr && jr.results_uploaded) ? jr.results_uploaded : (Array.isArray(jr && jr.lab_results) ? jr.lab_results : []);
        existing.forEach(r=>{
          const pid = String(r.patient_user_id || r.patient_userid || r.patient_id || '');
          const aid = String(r.appointment_id || r.appointmentId || r.appointment_id || '');
          if(pid === String(patientId) && aid) uploadedApptIds.add(aid);
        });
      }
    }catch(e){ console.error('Failed fetching existing results', e); }
  // server expects `user_id` query param — use that so results are scoped to the chosen patient
  const res = await fetch('get_manage_appointments.php?user_id=' + encodeURIComponent(patientId), { credentials: 'include' });
    if(!res.ok) return;
    const j = await res.json();
    const appts = Array.isArray(j.appointments) ? j.appointments : (Array.isArray(j.data) ? j.data : []);
    appts.forEach(a=>{
      // skip appointments that were cancelled (by patient or otherwise)
      const isCancelled = !!(a.cancelled_by || a.cancelled_at || (a.status && /cancel/i.test(String(a.status))));
      if(isCancelled) return; // ignore cancelled bookings

      // determine if this appointment should be considered "completed"
      const rawStatus = String(a.status || '').toLowerCase();
      const aptDate = a.date || a.appointment_date || '';
      const today = (typeof todayDateString === 'function') ? todayDateString() : null;
      const isCompleted = rawStatus.indexOf('completed') !== -1 || (aptDate && today && aptDate < today);
      // Only include completed appointments in the results-upload appointment list
      if(!isCompleted) return;

      const id = a.id || a.appointment_id || a.appointmentId || '';
      // skip appointments that already have uploaded results for this patient
      if(id && uploadedApptIds.has(String(id))) return;
      const date = a.date || a.appointment_date || a.appointment_date_time || '';
      const time = a.time || a.appointment_time || '';
      const service = a.service || a.appointment_service || a.type || '';
      const opt = document.createElement('option');
      opt.value = id;
      const parts = [];
      if(date) parts.push(formatDateToDisplay(date));
      if(time) parts.push(formatTimeToDisplay(time));
      if(service) parts.push(service);
      opt.textContent = parts.join(' • ') || ('#' + id);
      opt.dataset.date = date || '';
      opt.dataset.time = time || '';
      opt.dataset.service = service || '';
      sel.appendChild(opt);
    });
    sel.addEventListener('change', ()=>{
      const v = sel.value || '';
      const hid = document.getElementById('lab_appointment_id'); if(hid) hid.value = v;
    });
  }catch(err){ console.error('Failed populating appointments for patient', err); }
}

  // ensure patient map available
  try{ await populateNewbornPatientSelect(); } catch(e){}

  // populate appointments (patients) select
  await populateLabAppointments();

  // load existing lab results
  const tbody = document.querySelector('#labResultsTable tbody');
  if(!tbody) return;
  tbody.innerHTML = `<tr><td colspan="5" style="color:var(--muted);padding:20px;text-align:center">Loading laboratory results…</td></tr>`;
  try{
    const res = await fetch('get_results_upload.php', { credentials: 'include' });
    if(!res.ok){ const t = await res.text().catch(()=>'(no body)'); console.error('get_results_upload.php failed', res.status, t); tbody.innerHTML = `<tr><td colspan="5" style="color:var(--muted);padding:20px;text-align:center">Failed to load lab results.</td></tr>`; return; }
    let j;
    try{ j = await res.json(); } catch(e){ const t = await res.text().catch(()=>'(no body)'); console.error('Invalid JSON from get_results_upload.php', e, t); tbody.innerHTML = `<tr><td colspan="5" style="color:var(--muted);padding:20px;text-align:center">No lab results.</td></tr>`; return; }
    const results = Array.isArray(j.results_uploaded) ? j.results_uploaded : (Array.isArray(j.lab_results) ? j.lab_results : []);
    if(!j.success || results.length === 0) { tbody.innerHTML = `<tr><td colspan="5" style="color:var(--muted);padding:20px;text-align:center">No lab results.</td></tr>`; return; }

    tbody.innerHTML = results.map(r=>{
      const patient = r.patient_name || (r.patient_user_id && patientsMap[r.patient_user_id] ? patientsMap[r.patient_user_id].name : '') || 'Unknown';
      // prefer a human-friendly appointment type/service/result label when available
      let appt = '';
          if(r.appointment_type || r.type || r.result_type || r.service){
        appt = String(r.appointment_type || r.type || r.result_type || r.service);
      } else if(r.appointment_id){
        // try to derive a friendly label from the appointments select options populated earlier
        try{
              const opt = document.querySelector(`#labAppointmentForPatientSelect option[value="${r.appointment_id}"], #labAppointmentSelect option[value="${r.appointment_id}"]`);
          if(opt){
            appt = opt.dataset.type || opt.dataset.service || opt.textContent || '';
          }
        }catch(e){ appt = ''; }
      }
      if(!appt) appt = '-';
      const notes = r.notes || '';
              const filename = r.filename || r.url || r.file || '';
              // compute href if we have a filename, otherwise leave empty
              let href = '';
              if (filename) {
                href = filename || '';
                if(!/^https?:\/\//i.test(href)){
                  try{
                    const path = window.location.pathname || '/';
                    const base = path.replace(/\/[^\/]*$/, '/');
                    href = base + href.replace(/^\/+/, '');
                  }catch(e){ href = '/' + href.replace(/^\/+/, ''); }
                }
              }
              // include metadata attributes so the delegated click handler can show modal with context
              const metaPatient = escapeHtml(r.patient_name || r.patient || '');
              const metaInstruction = escapeHtml(r.notes || r.note || '');
              const metaDate = escapeHtml(r.checkup_date || r.checkupDate || r.uploaded_at || r.uploadedAt || r.created_at || '');
              const metaProvider = escapeHtml(r.practitioner_name || r.practitioner || r.provider || '');
              const metaId = escapeHtml(r.id || '');
              // clinical fields
              const metaBP = escapeHtml(r.blood_pressure || r.bp || '');
              const metaWeight = escapeHtml(r.weight || '' );
              const metaTemp = escapeHtml(r.temperature || r.temp || '');
              const metaPulse = escapeHtml(r.pulse || '');
              const metaRR = escapeHtml(r.respiratory_rate || r.rr || '');
              const metaGA = escapeHtml(r.gestation_age || r.ga || '');
              const metaFundal = escapeHtml(r.fundal_height || r.fundal || '');
              const metaFHR = escapeHtml(r.fetal_heart_rate || r.fht || '');
              const metaComplaints = escapeHtml(r.complaints || '');
              const metaAssessment = escapeHtml(r.assessment || '');
              const metaInstructions = escapeHtml(r.instructions || r.instruction || '');
              const metaFollowUp = escapeHtml(r.follow_up_date || r.follow_up || '');
              const hrefAttr = href ? escapeHtml(href) : '#';
              const targetAttr = href ? ' target="_blank" rel="noopener noreferrer"' : '';
              const displayFileName = filename ? `<span style="margin-left:8px;color:var(--muted)">${escapeHtml(filename)}</span>` : `<span style="margin-left:8px;color:var(--muted)">No file</span>`;
              const fileHtml = `<a href="${hrefAttr}"${targetAttr} class="prescription-file-link btn btn-view" data-file="${escapeHtml(href)}" data-patient="${metaPatient}" data-instruction="${metaInstruction}" data-date="${metaDate}" data-provider="${metaProvider}" data-id="${metaId}" data-blood-pressure="${metaBP}" data-weight="${metaWeight}" data-temperature="${metaTemp}" data-pulse="${metaPulse}" data-respiratory-rate="${metaRR}" data-gestation-age="${metaGA}" data-fundal-height="${metaFundal}" data-fetal-heart-rate="${metaFHR}" data-complaints="${metaComplaints}" data-assessment="${metaAssessment}" data-instructions="${metaInstructions}" data-follow-up-date="${metaFollowUp}">View</a> ${displayFileName}`;

              // build row display values
              const date = escapeHtml(formatDateTimeToDisplay(r.uploaded_at || r.date_uploaded || r.uploaded || ''));
              const apptText = escapeHtml(appt);
              const patientText = escapeHtml(patient);
              const notesText = escapeHtml(notes);

              return `<tr>
                <td>${patientText}</td>
                <td>${apptText}</td>
                <td style="min-width:180px">${notesText}</td>
                <td>${fileHtml}</td>
                <td>${date}</td>
              </tr>`;
    }).join('');

// wire refresh and upload
document.getElementById('btnRefreshLabAppts')?.addEventListener('click', ()=> populateLabAppointments());
document.getElementById('uploadLabBtn')?.addEventListener('click', async ()=>{
  const form = document.getElementById('formLabResult');
  const uploadBtn = document.getElementById('uploadLabBtn');
  const progressWrap = document.getElementById('labUploadProgressWrap');
  const progressBar = document.getElementById('labUploadProgressBar');
  const progressText = document.getElementById('labUploadProgressText');

  // prepare form data from the form (includes optional signature file)
  const fd = new FormData(form);
  fd.append('patient_user_id', document.getElementById('lab_patient_user_id').value || '');
  fd.append('patient_name', document.getElementById('lab_patient_name').value || '');
  fd.append('appointment_id', document.getElementById('lab_appointment_id').value || '');

  // attach canvas e-signature as multipart field `signature` (if drawn)
  try{
    if(window.__labSignatureToBlob){
      const blob = await new Promise(resolve => window.__labSignatureToBlob(resolve));
      if(blob && blob.size > 64) fd.append('signature', blob, 'signature.png');
    } else if(window.__prescriptionSignatureToBlob){
      const blob = await new Promise(resolve => window.__prescriptionSignatureToBlob(resolve));
      if(blob && blob.size > 64) fd.append('signature', blob, 'signature.png');
    } else {
      const can = document.getElementById('labSignatureCanvas');
      if(can && typeof can.toBlob === 'function'){
        const blob = await new Promise(resolve => can.toBlob(resolve, 'image/png'));
        if(blob && blob.size > 64) fd.append('signature', blob, 'signature.png');
      }
    }
  }catch(sigErr){ console.error('Signature capture error', sigErr); }

  // UI: show progress, disable button
  if(progressWrap) progressWrap.style.display = 'block';
  if(progressBar) progressBar.style.width = '0%';
  if(progressText) progressText.textContent = 'Uploading...';
  if(uploadBtn) uploadBtn.disabled = true;

  try{
    const xhr = new XMLHttpRequest();
    xhr.open('POST', 'save_results_upload.php', true);
    xhr.withCredentials = true;
    xhr.upload.onprogress = function(e){
      if(e.lengthComputable){
        const pct = Math.round((e.loaded / e.total) * 100);
        if(progressBar) progressBar.style.width = pct + '%';
        if(progressText) progressText.textContent = `Uploading — ${pct}%`;
      }
    };
    xhr.onreadystatechange = function(){
      if(xhr.readyState !== 4) return;
      if(xhr.status >= 200 && xhr.status < 300){
        let j = null;
        try{ j = xhr.responseText ? JSON.parse(xhr.responseText) : null; } catch(err){ console.error('Invalid JSON from save_results_upload.php', xhr.responseText); }
        if(j && j.success){
          if(progressBar) progressBar.style.width = '100%';
          if(progressText) progressText.textContent = 'Upload complete';
          try{ form.reset(); }catch(_){ }
          // clear drawn lab signature canvas if present
          try{
            if(window.__labSignatureCanvas){ const c = window.__labSignatureCanvas; const ctx2 = c.getContext('2d'); ctx2.clearRect(0,0,c.width, c.height); const hd = document.getElementById('labSignatureData'); if(hd) hd.value = ''; const statusEl = document.getElementById('labSignatureStatus'); if(statusEl) statusEl.textContent = 'No signature'; }
          }catch(_){ }
          // refresh the table and open preview if server provided a URL
          (async ()=>{
            try{ await loadLabResults(); }catch(e){}
            if(j.record && (j.record.file_url || j.record.url || j.record.result_file_url || j.url)){
              const fileUrl = j.record.file_url || j.record.url || j.record.result_file_url || j.url;
              try{
                const meta = {
                  patient: document.getElementById('lab_patient_name')?.value || '',
                  drugs: '',
                  instruction: document.getElementById('labNotes')?.value || '',
                  date: document.getElementById('labCheckupDate')?.value || '',
                  provider: document.getElementById('labPractitioner')?.value || ''
                };
                try{ showPrescriptionModal(fileUrl, meta); } catch(e){ window.open(fileUrl, '_blank'); }
              }catch(e){ window.open(fileUrl, '_blank'); }
            }
            showToast ? showToast('Uploaded successfully','success') : alert('Uploaded successfully');
            // hide progress after a short delay
            setTimeout(()=>{ if(progressWrap) progressWrap.style.display = 'none'; if(uploadBtn) uploadBtn.disabled = false; if(progressText) progressText.textContent = ''; }, 900);
          })();
        } else {
          const msg = (j && j.message) ? j.message : ('Server error while uploading.');
          showToast ? showToast(msg,'error') : alert(msg);
          if(uploadBtn) uploadBtn.disabled = false;
          if(progressText) progressText.textContent = 'Upload failed';
        }
      } else {
        const txt = xhr.responseText || (`Status ${xhr.status}`);
        console.error('save_results_upload.php error', xhr.status, txt);
        showToast ? showToast('Failed uploading lab result (server error)','error') : alert('Failed uploading lab result (server error)');
        if(uploadBtn) uploadBtn.disabled = false;
        if(progressText) progressText.textContent = 'Upload failed';
      }
    };
    xhr.onerror = function(){
      showToast ? showToast('Network error while uploading lab result','error') : alert('Network error while uploading lab result');
      if(uploadBtn) uploadBtn.disabled = false;
      if(progressText) progressText.textContent = 'Upload failed';
    };
    xhr.send(fd);
  }catch(err){
    console.error('Failed uploading lab result', err);
    showToast ? showToast('Network error while uploading lab result','error') : alert('Network error while uploading lab result');
    if(uploadBtn) uploadBtn.disabled = false;
    if(progressText) progressText.textContent = 'Upload failed';
  }
});

/* ---------- Newborns (already implemented) ---------- */
// (Re-use functions defined above)

/* ---------- Patients ---------- */
async function loadPatients(){
  const tbody = document.querySelector('#patientsTable tbody');
  tbody.innerHTML = `<tr><td colspan="6" style="color:var(--muted);padding:20px;text-align:center">Loading patients…</td></tr>`;
  try{
    const res = await fetch('get_patients.php', { credentials: 'include' });
    if(!res.ok){ const body = await res.text().catch(()=>'(no body)'); console.error('get_patients.php error', res.status, res.statusText, body); tbody.innerHTML = `<tr><td colspan="6" style="color:var(--muted);padding:20px;text-align:center">Failed to load patients.</td></tr>`; return; }
    const j = await res.json();
    if(!j.success || !Array.isArray(j.patients)) { tbody.innerHTML = `<tr><td colspan="6" style="color:var(--muted);padding:20px;text-align:center">No patients found.</td></tr>`; return; }

    tbody.innerHTML = j.patients.map(p=>{
      const id = escapeHtml(p.user_id || p.id || '');
      return `<tr data-user="${id}">
        <td>${escapeHtml(p.name||'')}</td>
        <td>${escapeHtml(p.age||'')}</td>
        <td>${escapeHtml(p.mobile_number||'')}</td>
        <td>${escapeHtml(p.email||'')}</td>
        <td>${escapeHtml(p.address||'')}</td>
        <td><button class="btn btn-view" data-action="view-patient" data-user="${id}">View patient details</button></td>
      </tr>`;
    }).join('');

    // wire buttons — open patient details modal
    document.querySelectorAll('#patientsTable button[data-action="view-patient"]').forEach(btn=>{
      btn.addEventListener('click', (e)=>{
        const userId = e.currentTarget.dataset.user;
        openPatientInfoModal(userId);
      });
    });

    // store patients into patientsMap so other panels (medical/newborn) can reuse

    // store patients into patientsMap so other panels (medical/newborn) can reuse
    j.patients.forEach(p => {
      const id = p.user_id || p.id || p.userId;
      if(id == null) return;
      patientsMap[id] = p;
    });

    // clicking a table row (not a button) selects that patient for the medical form
    document.querySelectorAll('#patientsTable tbody tr[data-user]').forEach(row=>{
      row.addEventListener('click', (e)=>{
        if(e.target.closest('button')) return; // ignore clicks on the action button
        const userId = row.dataset.user;
        selectPatientForMedical(userId, row);
      });
    });

  } catch(err){ console.error('Failed loading patients', err); tbody.innerHTML = `<tr><td colspan="6" style="color:var(--muted);padding:20px;text-align:center">Failed to load patients.</td></tr>`; }
}

/* Patient details modal helper and wiring (used by Patients list) */
function pick(obj, ...keys){ for(const k of keys){ try{ if(obj && obj[k] != null && String(obj[k]).trim() !== '') return obj[k]; }catch(e){} } return ''; }

async function openPatientInfoModal(patient_user_id){
  if(!patient_user_id) return alert('No patient id');
  const modal = document.getElementById('patientInfoModal');
  const closeBtn = document.getElementById('patientInfoClose');
  const viewAppts = document.getElementById('patientViewAppts');
  try{
    const res = await fetch('doctor_get_patient_details.php?patient_user_id=' + encodeURIComponent(patient_user_id), { credentials: 'include' });
    if(!res.ok) return alert('Failed to load patient details');
    const j = await res.json().catch(()=>null);
    if(!j || !j.success || !j.data) return alert(j && j.message ? j.message : 'No profile found');
    const r = j.data || {};
    // populate fields (flexible keys)
    try{ document.getElementById('mi_name').textContent = pick(r,'patient_name','name','full_name') || '';}catch(e){}
    try{ document.getElementById('mi_age').textContent = pick(r,'age','patient_age') || ''; }catch(e){}
    try{ document.getElementById('mi_address').textContent = pick(r,'address','addr','location') || ''; }catch(e){}
    try{ document.getElementById('mi_bday').textContent = pick(r,'birthdate','birthday','bday') || ''; }catch(e){}
    try{ document.getElementById('mi_mobile').textContent = pick(r,'mobile_number','mobile','cellphone','phone') || ''; }catch(e){}
    try{ document.getElementById('mi_email').textContent = pick(r,'email','user_email','email_address') || ''; }catch(e){}
    try{ document.getElementById('mi_civil_status').textContent = pick(r,'civil_status','civilstatus') || ''; }catch(e){}
    try{ document.getElementById('mi_nationality').textContent = pick(r,'nationality') || ''; }catch(e){}
    try{ document.getElementById('mi_religion').textContent = pick(r,'religion') || ''; }catch(e){}
    try{ document.getElementById('mi_blood_type').textContent = pick(r,'blood_type','bloodtype') || ''; }catch(e){}
    try{ document.getElementById('mi_allergies').textContent = pick(r,'allergies') || ''; }catch(e){}
    try{ document.getElementById('mi_past_medical').textContent = pick(r,'past_medical_conditions','past_medical') || ''; }catch(e){}
    try{ document.getElementById('mi_current_medications').textContent = pick(r,'current_medications') || ''; }catch(e){}
    try{ document.getElementById('mi_obstetric').textContent = pick(r,'obstetric_history','obstetric') || ''; }catch(e){}
    try{ document.getElementById('mi_pregnancies').textContent = pick(r,'number_of_pregnancies','pregnancies') || ''; }catch(e){}
    try{ document.getElementById('mi_deliveries').textContent = pick(r,'number_of_deliveries','deliveries') || ''; }catch(e){}
    try{ document.getElementById('mi_lmp').textContent = pick(r,'lmp') || ''; }catch(e){}
    try{ document.getElementById('mi_edd').textContent = pick(r,'edd') || ''; }catch(e){}
    try{ document.getElementById('mi_prev_preg_complication').textContent = pick(r,'previous_pregnancy_complication','prev_pregnancy_complication') || ''; }catch(e){}

    // set dataset for view appointments
    if(viewAppts) viewAppts.dataset.user = String(patient_user_id);
    if(modal){ modal.style.display = 'flex'; modal.setAttribute('aria-hidden','false'); }
    // focus close for accessibility
    try{ if(closeBtn) closeBtn.focus(); }catch(e){}
  }catch(err){ console.error('openPatientInfoModal error', err); alert('Failed to load patient details'); }
}

// modal controls: close + view appointments
document.getElementById('patientInfoClose')?.addEventListener('click', ()=>{
  const m = document.getElementById('patientInfoModal'); if(m){ m.style.display='none'; m.setAttribute('aria-hidden','true'); }
});
document.getElementById('patientViewAppts')?.addEventListener('click', (e)=>{
  const uid = e.currentTarget.dataset.user; const m = document.getElementById('patientInfoModal'); if(m){ m.style.display='none'; m.setAttribute('aria-hidden','true'); }
  if(uid) setTimeout(()=> loadManageAppointments(uid), 80);
});

/* Initial load: activate the currently marked sidebar item (or default to Patients)
   This ensures the matching panel is unhidden and its data loader runs. */
const initialNav = document.querySelector('nav.sidebar .nav-item.active') || document.querySelector('nav.sidebar .nav-item[data-panel="patients"]');
if(initialNav){
  // trigger the same behavior as a user click
  initialNav.click();
} else {
  // fallback: load patients list and show the patients panel
  loadPatients();
  const p = document.getElementById('panel-patients'); if(p) p.hidden = false;
}
// patient info modal close is handled above with proper focus/aria management

// Ensure filename display updates when a file is selected (attach once)
(function(){
  const fileEl = document.getElementById('labFile');
  if(!fileEl) return;
  fileEl.addEventListener('change', function(){
    try{
      const nameWrap = document.getElementById('labFileName');
      if(!nameWrap) return;
      if(this.files && this.files.length) nameWrap.textContent = this.files[0].name; else nameWrap.textContent = 'No file chosen';
    }catch(e){}
  });
})();

// Ensure prescription filename display updates when a file is selected
(function(){
  const fileEl = document.getElementById('prescriptionFile');
  if(!fileEl) return;
  fileEl.addEventListener('change', function(){
    try{
      const nameWrap = document.getElementById('prescriptionFileName');
      if(!nameWrap) return;
      if(this.files && this.files.length) nameWrap.textContent = this.files[0].name; else nameWrap.textContent = 'No file chosen';
    }catch(e){}
  });
})();

// Initialize on-page lab signature canvas (clear / undo / blank detection)
(function initLabSignature(){
  const canvas = document.getElementById('labSignatureCanvas');
  const clearBtn = document.getElementById('labSigClearBtn');
  const undoBtn = document.getElementById('labSigUndoBtn');
  const statusEl = document.getElementById('labSignatureStatus');
  const hiddenData = document.getElementById('labSignatureData');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  const ratio = window.devicePixelRatio || 1;
  const width = canvas.width;
  const height = canvas.height;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  canvas.style.width = width + 'px';
  canvas.style.height = height + 'px';
  ctx.scale(ratio, ratio);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = '#000';

  let drawing = false;
  let currentPath = null;
  const paths = [];

  function isCanvasBlank(){
    try{
      const img = ctx.getImageData(0,0,canvas.width/ratio, canvas.height/ratio);
      const d = img.data;
      for(let i=3;i<d.length;i+=4){ if(d[i] !== 0) return false; }
      return true;
    }catch(e){ return false; }
  }

  function setStatus(){
    const blank = isCanvasBlank();
    if(statusEl) statusEl.textContent = blank ? 'No signature' : 'Signed';
    if(hiddenData) hiddenData.value = blank ? '' : '1';
  }

  function drawPath(path){ if(!path || !path.length) return; ctx.beginPath(); ctx.moveTo(path[0].x, path[0].y); for(let i=1;i<path.length;i++){ ctx.lineTo(path[i].x, path[i].y); } ctx.stroke(); }

  function redraw(){ ctx.clearRect(0,0,canvas.width/ratio, canvas.height/ratio); for(const p of paths) drawPath(p); setStatus(); }

  canvas.addEventListener('pointerdown', function(e){ e.preventDefault(); drawing = true; canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId); const rect = canvas.getBoundingClientRect(); const x = (e.clientX - rect.left); const y = (e.clientY - rect.top); currentPath = [{x,y}]; });
  canvas.addEventListener('pointermove', function(e){ if(!drawing || !currentPath) return; const rect = canvas.getBoundingClientRect(); const x = (e.clientX - rect.left); const y = (e.clientY - rect.top); currentPath.push({x,y}); const a = currentPath; const la = a.length; if(la >= 2){ ctx.beginPath(); ctx.moveTo(a[la-2].x, a[la-2].y); ctx.lineTo(a[la-1].x, a[la-1].y); ctx.stroke(); } });
  function endStroke(e){ if(!drawing) return; drawing = false; try{ canvas.releasePointerCapture && canvas.releasePointerCapture(e && e.pointerId); }catch(_){ } if(currentPath && currentPath.length){ paths.push(currentPath); } currentPath = null; setStatus(); }
  canvas.addEventListener('pointerup', endStroke); canvas.addEventListener('pointercancel', endStroke);

  if(clearBtn) clearBtn.addEventListener('click', function(e){ e.preventDefault(); paths.length = 0; redraw(); });
  if(undoBtn) undoBtn.addEventListener('click', function(e){ e.preventDefault(); paths.pop(); redraw(); });

  window.__labSignatureCanvas = canvas;
  window.__labSignatureIsBlank = isCanvasBlank;
  window.__labSignatureToBlob = function(cb){ if(isCanvasBlank()){ cb(null); return; } canvas.toBlob(function(b){ cb(b); }, 'image/png'); };
  setStatus();
})();

// Prescription file preview modal handlers
function showPrescriptionModal(fileUrl, meta){
  try{
    const modal = document.getElementById('prescriptionViewModal');
    const body = document.getElementById('prescriptionViewBody');
    const download = document.getElementById('prescriptionDownloadLink');
    if(!modal || !body) return;
    // clear body
    body.innerHTML = '';
    download.href = fileUrl || '#';
    const lower = (fileUrl || '').toLowerCase();
    // Normalize bare filenames (e.g. "1763313911_...pdf") into the uploads path so
    // the HEAD request doesn't go to the site root and return 404.
    (async ()=>{
      try{
        const isAbsolute = /^(https?:)?\/\//i.test(String(fileUrl || '')) || String(fileUrl || '').startsWith('/');
        const looksLikeBareFilename = !!fileUrl && !isAbsolute && String(fileUrl).indexOf('/') === -1;
        const scriptDir = (window.location && window.location.pathname) ? window.location.pathname.replace(/\/[^/]*$/, '') : '';
        if(looksLikeBareFilename){
          // derive script base (e.g. '/drea') from current pathname and prefix uploads folder
          const candidate = (scriptDir ? scriptDir + '/' : '/') + 'assets/uploads/results_uploaded/' + String(fileUrl);
          fileUrl = candidate.replace(/\/+/g, '/');
        }

        // if fileUrl is relative without leading slash, prefix with scriptDir to make root-relative
        if(fileUrl && !/^(https?:)?\/\//i.test(fileUrl) && !fileUrl.startsWith('/')){
          fileUrl = (scriptDir ? scriptDir + '/' : '/') + String(fileUrl);
        }

        // If fileUrl looks like '/drea/<filename>.pdf' (missing uploads folder), rewrite to uploads path
        try{
          if(fileUrl && typeof fileUrl === 'string'){
            const parts = fileUrl.split('/').filter(Boolean);
            const last = parts.length ? parts[parts.length-1] : '';
            if(last && /\.(pdf|png|jpe?g|gif|bmp|webp)$/i.test(last)){
              const containsUploads = fileUrl.indexOf('assets/uploads') !== -1 || fileUrl.indexOf('uploads/results_uploaded') !== -1;
              // typical bad form: ['/drea', '17633...pdf'] -> rewrite
              if(!containsUploads && parts.length === 2){
                // parts[0] is scriptDir without leading slash, parts[1] is filename
                fileUrl = '/' + parts[0] + '/assets/uploads/results_uploaded/' + last;
              }
            }
          }
        }catch(_){ /* ignore */ }
      }catch(_){ /* ignore normalization errors and proceed */ }

      // preflight: try a HEAD request to make sure the file exists before embedding
      
      if(!fileUrl){
        // show metadata when file missing
        if(meta){
          const info = document.createElement('div');
          info.style.padding = '12px';
          info.style.color = 'var(--muted)';
          let s = '';
          if(meta.patient) s += '<div><strong>Patient:</strong> ' + escapeHtml(meta.patient) + '</div>';
          if(meta.date) s += '<div><strong>Date:</strong> ' + escapeHtml(formatDateToDisplay(meta.date)) + '</div>';
          if(meta.blood_pressure) s += '<div><strong>BP:</strong> ' + escapeHtml(meta.blood_pressure) + '</div>';
          if(meta.weight) s += '<div><strong>Weight (kg):</strong> ' + escapeHtml(meta.weight) + '</div>';
          if(meta.temperature) s += '<div><strong>Temperature (°C):</strong> ' + escapeHtml(meta.temperature) + '</div>';
          if(meta.pulse) s += '<div><strong>Pulse:</strong> ' + escapeHtml(meta.pulse) + '</div>';
          if(meta.respiratory_rate) s += '<div><strong>Resp. Rate:</strong> ' + escapeHtml(meta.respiratory_rate) + '</div>';
          if(meta.gestation_age) s += '<div><strong>Gestation (wks):</strong> ' + escapeHtml(meta.gestation_age) + '</div>';
          if(meta.fundal_height) s += '<div><strong>Fundal Height (cm):</strong> ' + escapeHtml(meta.fundal_height) + '</div>';
          if(meta.fetal_heart_rate) s += '<div><strong>Fetal Heart Rate:</strong> ' + escapeHtml(meta.fetal_heart_rate) + '</div>';
          if(meta.complaints) s += '<div style="margin-top:8px"><strong>Complaints:</strong><div style="white-space:pre-wrap;margin-top:6px">' + escapeHtml(meta.complaints) + '</div></div>';
          if(meta.assessment) s += '<div style="margin-top:8px"><strong>Assessment:</strong><div style="white-space:pre-wrap;margin-top:6px">' + escapeHtml(meta.assessment) + '</div></div>';
          if(meta.instructions) s += '<div style="margin-top:8px"><strong>Instructions:</strong><div style="white-space:pre-wrap;margin-top:6px">' + escapeHtml(meta.instructions) + '</div></div>';
          if(meta.provider) s += '<div style="margin-top:8px"><strong>Provider:</strong> ' + escapeHtml(meta.provider) + '</div>';
          if(meta.follow_up_date) s += '<div style="margin-top:6px"><strong>Follow-up:</strong> ' + escapeHtml(formatDateToDisplay(meta.follow_up_date)) + '</div>';
          info.innerHTML = s;
          body.appendChild(info);
        } else {
          body.innerHTML = '<div style="padding:12px;color:var(--muted)">No file specified.</div>';
        }
        modal.style.display = 'flex'; modal.setAttribute('aria-hidden','false');
        return;
      }
      let ok = false;
      try{
        const h = await fetch(fileUrl, { method: 'HEAD', credentials: 'include' });
        ok = h && h.ok;
      }catch(_){ ok = false; }

      if(!ok){
        // file not reachable — show friendly message and keep download link so user can try
        body.innerHTML = `<div style="padding:20px;text-align:center;color:var(--muted)">The file could not be loaded (not found or inaccessible). Use the Download link to try opening it directly.</div>`;
        modal.style.display = 'flex'; modal.setAttribute('aria-hidden','false');
        try{ const doneBtn = document.getElementById('prescriptionViewDone'); if(doneBtn) doneBtn.focus(); }catch(e){}
        return;
      }

      // insert metadata + small signature column layout above embedded file
      try{
        const container = document.createElement('div');
        container.style.display = 'flex';
        container.style.gap = '20px';
        container.style.alignItems = 'flex-start';
        container.style.justifyContent = 'space-between';
        container.style.padding = '6px 12px 18px 12px';

        const left = document.createElement('div');
        left.style.flex = '1 1 auto';
        left.style.minWidth = '220px';

        // metadata
        if(meta){
          const infoWrap = document.createElement('div');
          infoWrap.style.padding = '6px 0 0 0';
          let infoHtml = '';
          if(meta.patient) infoHtml += `<div style="margin-bottom:8px"><strong>Patient:</strong> ${escapeHtml(meta.patient)}</div>`;
          if(meta.date) infoHtml += `<div style="margin-bottom:8px"><strong>Date:</strong> ${escapeHtml(formatDateToDisplay(meta.date))}</div>`;
          if(meta.blood_pressure) infoHtml += `<div style="margin-bottom:6px"><strong>BP:</strong> ${escapeHtml(meta.blood_pressure)}</div>`;
          if(meta.weight) infoHtml += `<div style="margin-bottom:6px"><strong>Weight (kg):</strong> ${escapeHtml(meta.weight)}</div>`;
          if(meta.temperature) infoHtml += `<div style="margin-bottom:6px"><strong>Temp (°C):</strong> ${escapeHtml(meta.temperature)}</div>`;
          if(meta.pulse) infoHtml += `<div style="margin-bottom:6px"><strong>Pulse:</strong> ${escapeHtml(meta.pulse)}</div>`;
          if(meta.respiratory_rate) infoHtml += `<div style="margin-bottom:6px"><strong>Resp. Rate:</strong> ${escapeHtml(meta.respiratory_rate)}</div>`;
          if(meta.gestation_age) infoHtml += `<div style="margin-bottom:6px"><strong>Gestation (wks):</strong> ${escapeHtml(meta.gestation_age)}</div>`;
          if(meta.fundal_height) infoHtml += `<div style="margin-bottom:6px"><strong>Fundal Height (cm):</strong> ${escapeHtml(meta.fundal_height)}</div>`;
          if(meta.fetal_heart_rate) infoHtml += `<div style="margin-bottom:6px"><strong>Fetal HR:</strong> ${escapeHtml(meta.fetal_heart_rate)}</div>`;
          if(meta.complaints) infoHtml += `<div style="margin-top:8px"><strong>Complaints:</strong><div style='white-space:pre-wrap;margin-top:6px'>${escapeHtml(meta.complaints)}</div></div>`;
          if(meta.assessment) infoHtml += `<div style="margin-top:8px"><strong>Assessment:</strong><div style='white-space:pre-wrap;margin-top:6px'>${escapeHtml(meta.assessment)}</div></div>`;
          if(meta.instructions) infoHtml += `<div style="margin-top:8px"><strong>Instructions:</strong><div style='white-space:pre-wrap;margin-top:6px'>${escapeHtml(meta.instructions)}</div></div>`;
          if(meta.provider) infoHtml += `<div style="margin-top:10px"><strong>Provider:</strong> ${escapeHtml(meta.provider)}</div>`;
          if(meta.follow_up_date) infoHtml += `<div style="margin-top:6px"><strong>Follow-up:</strong> ${escapeHtml(formatDateToDisplay(meta.follow_up_date))}</div>`;
          infoWrap.innerHTML = infoHtml;
          left.appendChild(infoWrap);
        }

        const right = document.createElement('div');
        right.style.flex = '0 0 240px';
        right.style.display = 'flex';
        right.style.flexDirection = 'column';
        right.style.alignItems = 'center';
        right.style.justifyContent = 'flex-end';
        right.style.minHeight = '160px';

        container.appendChild(left);
        container.appendChild(right);
        body.appendChild(container);

        // file exists — embed according to file type
        if(lower.endsWith('.pdf')){
          const iframe = document.createElement('iframe');
          iframe.src = fileUrl;
          iframe.style.width = '100%'; iframe.style.height = '60vh'; iframe.style.border = '0';
          // place iframe below metadata (full width) instead of right column
          body.appendChild(iframe);
          modal.style.display = 'flex'; modal.setAttribute('aria-hidden','false');
          return;
        } else if(lower.match(/\.(png|jpe?g|gif|bmp|webp)$/)){
          const img = document.createElement('img');
          img.src = fileUrl;
          img.style.width = '220px';
          img.style.maxWidth = '45vw';
          img.style.height = 'auto';
          img.style.objectFit = 'contain';
          img.style.boxShadow = '0 6px 18px rgba(16,24,40,0.08)';
          img.style.borderRadius = '6px';
          img.style.marginBottom = '6px';
          right.appendChild(img);
          // show provider role + name under signature; fallback to header user name if not present
          const providerName = (meta && meta.provider) ? meta.provider : (document.getElementById('hdrName') ? document.getElementById('hdrName').textContent : '');
          if(providerName){
            const providerLabel = 'Midwife: ' + providerName;
            const cap = document.createElement('div');
            cap.style.marginTop = '6px';
            cap.style.textAlign = 'center';
            cap.style.fontSize = '0.95rem';
            cap.style.color = 'var(--muted)';
            cap.textContent = providerLabel;
            right.appendChild(cap);
          }
          modal.style.display = 'flex'; modal.setAttribute('aria-hidden','false');
          return;
        } else {
          const a = document.createElement('a'); a.href = fileUrl; a.target = '_blank'; a.textContent = 'Open file in new tab / download';
          body.appendChild(a);
          modal.style.display = 'flex'; modal.setAttribute('aria-hidden','false');
          return;
        }
      }catch(e){ console.warn('Failed rendering meta in modal', e); }
    })();
    // save last focused element so we can restore focus on close
    try{ window.__lastFocusedBeforePrescriptionModal = document.activeElement; }catch(e){}
    modal.style.display = 'flex'; modal.setAttribute('aria-hidden','false');
    // move focus into the modal (to a sensible control) for accessibility
    try{ const closeBtn = document.getElementById('prescriptionViewClose'); if(closeBtn) closeBtn.focus(); }catch(e){}
  }catch(e){ console.error('showPrescriptionModal error', e); window.open(fileUrl, '_blank'); }
}

function closePrescriptionModal(){
  const modal = document.getElementById('prescriptionViewModal');
  const body = document.getElementById('prescriptionViewBody');
  if(!modal) return;
  // move focus out of the modal before hiding it to avoid aria-hidden on a focused element
  try{
    // prefer restoring previous focused element
    const prev = window.__lastFocusedBeforePrescriptionModal;
    // blur any focused element inside the modal first
    if(document.activeElement && modal.contains(document.activeElement)){
      try{ document.activeElement.blur(); }catch(e){}
    }
    if(prev && typeof prev.focus === 'function'){
      try{ prev.focus(); }catch(e){}
    } else {
      try{ document.body.focus(); }catch(e){}
    }
  }catch(e){ /* ignore focus restore errors */ }

  modal.style.display = 'none';
  modal.setAttribute('aria-hidden','true');
  if(body) body.innerHTML = '';
}

document.getElementById('prescriptionViewClose')?.addEventListener('click', ()=> closePrescriptionModal());

// Delegate clicks on prescription file links to open modal (links have class `prescription-file-link`)
document.addEventListener('click', function(e){
  const a = e.target.closest && (e.target.closest('a.prescription-file-link') || e.target.closest('a.screening-file-link'));
  if(!a) return;
  try{
    e.preventDefault();
    const file = a.dataset.file || a.getAttribute('href');
    const meta = {
      patient: a.dataset.patient || '',
      drugs: a.dataset.drugs || '',
      instruction: a.dataset.instruction || '',
      date: a.dataset.date || '',
      id: a.dataset.id || '',
      provider: a.dataset.provider || '',
      blood_pressure: a.dataset.bloodPressure || a.dataset['blood-pressure'] || '',
      weight: a.dataset.weight || '',
      temperature: a.dataset.temperature || a.dataset.temp || '',
      pulse: a.dataset.pulse || '',
      respiratory_rate: a.dataset.respiratoryRate || a.dataset['respiratory-rate'] || '',
      gestation_age: a.dataset.gestationAge || a.dataset['gestation-age'] || '',
      fundal_height: a.dataset.fundalHeight || a.dataset['fundal-height'] || '',
      fetal_heart_rate: a.dataset.fetalHeartRate || a.dataset['fetal-heart-rate'] || '',
      complaints: a.dataset.complaints || '',
      assessment: a.dataset.assessment || '',
      instructions: a.dataset.instructions || a.dataset.instruction || '',
      follow_up_date: a.dataset.followUpDate || a.dataset['follow-up-date'] || ''
    };
    if(file) showPrescriptionModal(file, meta);
  } catch(err){ console.error(err); }
});

/* Make sure manage panel loads when user clicks Manage in sidebar */
document.querySelectorAll('nav.sidebar .nav-item').forEach(item=>{
  if(item.dataset.panel === 'manage'){
    item.addEventListener('click', ()=> loadManageAppointments());
  }
});

// ensure patients nav item loads patients
document.querySelectorAll('nav.sidebar .nav-item').forEach(item=>{
  if(item.dataset.panel === 'patients'){
    item.addEventListener('click', ()=> loadPatients());
  }
});

/* Periodically refresh overview (optional) */
setInterval(()=> {
  const active = document.querySelector('nav.sidebar .nav-item.active')?.dataset.panel;
  if(active === 'patients') loadPatients();
}, 60_000); /* refresh every 60s */

// Mobile sidebar toggle (hamburger)
document.addEventListener('DOMContentLoaded', function(){
  const hb = document.getElementById('hamburgerBtn');
  const sidebar = document.querySelector('nav.sidebar');
  if(!hb || !sidebar) return;
  let overlay = null;
  function ensureOverlay(){
    if(overlay) return overlay;
    overlay = document.getElementById('mobileSidebarOverlay');
    if(!overlay){ overlay = document.createElement('div'); overlay.id = 'mobileSidebarOverlay'; overlay.style.display='none'; document.body.appendChild(overlay); }
    overlay.addEventListener('click', closeSidebar);
    return overlay;
  }
  function openSidebar(){
    ensureOverlay();
    sidebar.classList.add('mobile-open');
    overlay.style.display = 'block';
    document.body.style.overflow = 'hidden';
  }
  function closeSidebar(){
    sidebar.classList.remove('mobile-open');
    if(overlay) overlay.style.display = 'none';
    document.body.style.overflow = '';
  }
  hb.addEventListener('click', function(e){
    e.stopPropagation();
    if(sidebar.classList.contains('mobile-open')) closeSidebar(); else openSidebar();
  });
  // close on Escape or when resizing to wide
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape') closeSidebar(); });
  window.addEventListener('resize', function(){ if(window.innerWidth > 900) closeSidebar(); });
});


