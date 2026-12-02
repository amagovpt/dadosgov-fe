"use client";

import { useEffect, useRef, useState } from "react";
import { fetchHarvester, fetchHarvestBackends, fetchHarvestJobs } from "@/service/api/harvesters";
import type { HarvestBackend, HarvestJob, HarvestSource } from "@/service/types/harvester";

interface UseHarvesterDetailDataParams {
  slug: string;
  orgId?: string;
}

export function useHarvesterDetailData({ slug, orgId }: UseHarvesterDetailDataParams) {
  const [source, setSource] = useState<HarvestSource | null>(null);
  const [jobs, setJobs] = useState<HarvestJob[]>([]);
  const [jobsTotal, setJobsTotal] = useState(0);
  const [jobsPage, setJobsPage] = useState(1);
  const [jobsPageSize, setJobsPageSize] = useState(10);
  const [backends, setBackends] = useState<HarvestBackend[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const jobsInitialLoadDone = useRef(false);
  const isForbidden = Boolean(orgId && source && source.organization?.id !== orgId);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const data = await fetchHarvester(slug);
        if (cancelled) return;
        setSource(data);
        // A member cannot substitute another organization's source ID in their own URL.
        if (!data || (orgId && data.organization?.id !== orgId)) return;

        const [backendsData, jobsResponse] = await Promise.all([
          fetchHarvestBackends(),
          fetchHarvestJobs(data.id, 1, 10),
        ]);
        if (cancelled) return;
        setBackends(backendsData);
        setJobs(jobsResponse.data || []);
        setJobsTotal(jobsResponse.total || 0);
      } catch (error) {
        console.error("Error loading harvester:", error);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [slug, orgId]);

  useEffect(() => {
    if (!jobsInitialLoadDone.current) {
      jobsInitialLoadDone.current = true;
      return;
    }
    if (!source || isForbidden) return;
    const sourceId = source.id;

    async function loadJobsPage() {
      try {
        const jobsResponse = await fetchHarvestJobs(sourceId, jobsPage, jobsPageSize);
        setJobs(jobsResponse.data || []);
        setJobsTotal(jobsResponse.total || 0);
      } catch (error) {
        console.error("Error loading jobs:", error);
      }
    }

    loadJobsPage();
  }, [jobsPage, jobsPageSize, source, isForbidden]);

  return {
    backends,
    isForbidden,
    isLoading,
    jobs,
    jobsPage,
    jobsPageSize,
    jobsTotal,
    setJobsPage,
    setJobsPageSize,
    setSource,
    source,
  };
}
