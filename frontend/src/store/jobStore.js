import { create } from 'zustand'

const useJobStore = create((set) => ({
  currentJobId: null,
  jobStatus:    null,
  jobResult:    null,
  isPolling:    false,

  setJobId:     (id)     => set({ currentJobId: id, jobResult: null, jobStatus: null }),
  setJobStatus: (status) => set({ jobStatus: status }),
  setJobResult: (result) => set({ jobResult: result }),
  setPolling:   (val)    => set({ isPolling: val }),
  reset:        ()       => set({ currentJobId: null, jobStatus: null, jobResult: null, isPolling: false }),
}))

export default useJobStore