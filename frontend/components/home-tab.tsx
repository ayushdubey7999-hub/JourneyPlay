"use client";

import { useEffect, useMemo } from "react";

import { ContinueWatchingRow } from "@/components/continue-watching-row";
import { FeaturedBanner } from "@/components/featured-banner";
import { JourneyInfoCard } from "@/components/journey-info-card";
import { LanguageContentRows } from "@/components/language-content-rows";
import { LowTimeAlert } from "@/components/low-time-alert";
import { QuickCategoryGrid } from "@/components/quick-category-grid";
import { TimePackSelector } from "@/components/time-pack-selector";
import { TravelBasedContent } from "@/components/travel-based-content";
import { TrendingTravelContent } from "@/components/trending-travel-content";
import { ViewingTimeCard } from "@/components/viewing-time-card";
import { formatClockDuration } from "@/lib/format";
import {
  contentCatalog,
  contentLanguages,
  featuredSlides,
  minutesToHoursLabel,
  quickCategories,
  timePacks,
  type ContentLanguage,
  type JourneyFit,
  type OttContent
} from "@/lib/ott-data";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hooks";
import { selectJourney, tickJourneyTime } from "@/lib/redux/slices/journeySlice";
import { selectLanguage, setSelectedLanguage } from "@/lib/redux/slices/languageSlice";
import { addWatchTime, selectWatchTime, tickWatchTime } from "@/lib/redux/slices/watchTimeSlice";
import { pauseWatching, resumeWatching, selectVideo, startWatching, tickPlayback } from "@/lib/redux/slices/videoSlice";
import { selectUser, setLanguagePreference } from "@/lib/redux/slices/userSlice";

type ContinueWatchingItem = OttContent & {
  progressSeconds: number;
  resumeLabel: string;
  remainingLabel: string;
  progressPercent: number;
  isCurrent: boolean;
};

function getJourneyFit(totalSeconds: number): JourneyFit {
  const minutes = Math.ceil(totalSeconds / 60);

  if (minutes <= 60) {
    return "short";
  }

  if (minutes <= 150) {
    return "medium";
  }

  return "long";
}

function getFitTitle(fit: JourneyFit) {
  if (fit === "short") {
    return "Short journey";
  }

  if (fit === "medium") {
    return "Mid-journey picks";
  }

  return "Long-haul watches";
}

function getFitDescription(fit: JourneyFit) {
  if (fit === "short") {
    return "Movies under 1 hour, comedy specials, and quick kids content.";
  }

  if (fit === "medium") {
    return "Movies under 2 hours plus mini-series and documentaries.";
  }

  return "Full-length movies and longer series for extended travel windows.";
}

function formatRemainingLabel(seconds: number) {
  return minutesToHoursLabel(Math.ceil(seconds / 60));
}

export function HomeTab() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUser);
  const language = useAppSelector(selectLanguage);
  const journey = useAppSelector(selectJourney);
  const watchTime = useAppSelector(selectWatchTime);
  const video = useAppSelector(selectVideo);

  const lowTime = watchTime.remainingSeconds <= watchTime.lowTimeThresholdSeconds;
  const activeLanguage = language.selectedLanguage;
  const journeyFit = getJourneyFit(journey.estimatedJourneySeconds);

  useEffect(() => {
    dispatch(setSelectedLanguage(user.languagePreference));
  }, [dispatch, user.languagePreference]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      dispatch(tickJourneyTime(1));

      if (video.isPlaying) {
        dispatch(tickWatchTime(1));
        dispatch(tickPlayback(1));
      }
    }, 1000);

    return () => window.clearInterval(interval);
  }, [dispatch, video.isPlaying]);

  useEffect(() => {
    if (watchTime.remainingSeconds === 0 && video.isPlaying) {
      dispatch(pauseWatching());
    }
  }, [dispatch, video.isPlaying, watchTime.remainingSeconds]);

  const contentById = useMemo(() => new Map(contentCatalog.map((item) => [item.id, item])), []);

  const continueWatching = useMemo<ContinueWatchingItem[]>(() => {
    return video.playbackEntries
      .map((entry) => {
        const content = contentById.get(entry.contentId);
        if (!content) {
          return null;
        }

        const totalSeconds = content.durationMinutes * 60;
        const progressSeconds = Math.min(entry.progressSeconds, totalSeconds);
        const remainingSeconds = Math.max(0, totalSeconds - progressSeconds);

        return {
          ...content,
          progressSeconds,
          resumeLabel: progressSeconds === 0 ? "Start from the beginning" : `Resume at ${formatClockDuration(progressSeconds)}`,
          remainingLabel: formatRemainingLabel(remainingSeconds),
          progressPercent: totalSeconds === 0 ? 0 : Math.min(100, (progressSeconds / totalSeconds) * 100),
          isCurrent: video.activeContentId === content.id
        };
      })
      .filter((item): item is ContinueWatchingItem => Boolean(item))
      .slice(0, 4);
  }, [contentById, video.activeContentId, video.playbackEntries]);

  const visibleContent = useMemo(() => {
    const remainingMinutes = Math.max(1, Math.floor(watchTime.remainingSeconds / 60));
    return contentCatalog.filter((item) => item.durationMinutes <= remainingMinutes);
  }, [watchTime.remainingSeconds]);

  const recommendedForJourney = useMemo(() => {
    const remainingMinutes = Math.max(1, Math.floor(watchTime.remainingSeconds / 60));

    return contentCatalog
      .filter((item) => item.durationMinutes <= remainingMinutes)
      .filter((item) => item.language === activeLanguage || item.routeFit === journeyFit)
      .sort((left, right) => Number(right.trending) - Number(left.trending) || left.durationMinutes - right.durationMinutes)
      .slice(0, 4);
  }, [activeLanguage, journeyFit, watchTime.remainingSeconds]);

  const travelGroups = useMemo(() => {
    const orderedFits: JourneyFit[] = journeyFit === "short" ? ["short", "medium", "long"] : journeyFit === "medium" ? ["medium", "short", "long"] : ["long", "medium", "short"];

    return orderedFits.map((fit) => ({
      title: getFitTitle(fit),
      description: getFitDescription(fit),
      badge: fit === journeyFit ? "Best match" : fit === "short" ? "Fast watch" : fit === "medium" ? "Balanced" : "Full watch",
      items: contentCatalog.filter((item) => item.routeFit === fit && item.durationMinutes <= Math.max(1, Math.floor(watchTime.remainingSeconds / 60)) + (fit === "long" ? 120 : 0)).slice(0, 4)
    }));
  }, [journeyFit, watchTime.remainingSeconds]);

  const languageRows = useMemo(() => {
    const rows = contentLanguages.map((itemLanguage) => ({
      language: itemLanguage,
      label: `${itemLanguage} Picks`,
      items: visibleContent.filter((item) => item.language === itemLanguage).slice(0, 4)
    }));

    return rows.sort((left, right) => Number(right.language === activeLanguage) - Number(left.language === activeLanguage));
  }, [activeLanguage, visibleContent]);

  const trendingSections = useMemo(
    () => [
      {
        title: "Trending Under 2 Hours",
        label: "Travel window friendly",
        items: contentCatalog.filter((item) => item.trending && item.durationMinutes <= 120).slice(0, 4)
      },
      {
        title: "Trending in Hindi",
        label: "Language hot list",
        items: contentCatalog.filter((item) => item.trending && item.language === "Hindi").slice(0, 4)
      },
      {
        title: "Trending in Tamil",
        label: "Language hot list",
        items: contentCatalog.filter((item) => item.trending && item.language === "Tamil").slice(0, 4)
      }
    ],
    []
  );

  const recentlyAdded = useMemo(() => contentCatalog.filter((item) => item.recentlyAdded).slice(0, 6), []);

  function handleTopUp(packId: string) {
    const pack = timePacks.find((item) => item.id === packId) ?? timePacks[0];
    dispatch(addWatchTime({ minutes: pack.minutes, packName: pack.name }));
  }

  function handlePlay(contentId: string) {
    dispatch(startWatching(contentId));
  }

  function handleResume(contentId: string) {
    dispatch(resumeWatching(contentId));
  }

  function handleLanguageChange(nextLanguage: ContentLanguage) {
    dispatch(setSelectedLanguage(nextLanguage));
    dispatch(setLanguagePreference(nextLanguage));
  }

  function handleCategorySelect(categoryId: string) {
    const candidate = contentCatalog.find((item) => item.category === categoryId && item.language === activeLanguage)
      ?? contentCatalog.find((item) => item.category === categoryId)
      ?? contentCatalog[0];

    if (candidate) {
      dispatch(startWatching(candidate.id));
    }
  }

  const countdownLabel = formatClockDuration(watchTime.remainingSeconds);

  return (
    <div className="home-shell stack">
      <div className="home-top-grid">
        <ViewingTimeCard
          remainingSeconds={watchTime.remainingSeconds}
          purchasedPackName={watchTime.purchasedPackName}
          lowTime={lowTime}
          countdownLabel={countdownLabel}
          onBuyMoreTime={() => handleTopUp("pack-1h")}
        />
        <JourneyInfoCard
          travelMode={journey.travelMode}
          route={journey.route}
          journeyLabel={journey.journeyLabel}
          estimatedJourneySeconds={journey.estimatedJourneySeconds}
          remainingJourneySeconds={journey.remainingJourneySeconds}
        />
      </div>

      <LowTimeAlert remainingSeconds={watchTime.remainingSeconds} onTopUp={() => handleTopUp("pack-1h")} />

      <TimePackSelector packs={timePacks} onSelectPack={(pack) => handleTopUp(pack.id)} />

      <FeaturedBanner slides={featuredSlides} onPrimaryAction={() => handleTopUp("pack-1h")} />

      <ContinueWatchingRow items={continueWatching} onResume={handleResume} />

      <TravelBasedContent groups={travelGroups} onStartWatching={handlePlay} />

      <LanguageContentRows selectedLanguage={activeLanguage} rows={languageRows} onLanguageChange={handleLanguageChange} onPlay={handlePlay} />

      <QuickCategoryGrid categories={quickCategories} onSelectCategory={handleCategorySelect} />

      <TrendingTravelContent sections={trendingSections} onPlay={handlePlay} />

      <section className="section stack">
        <div className="section-heading compact">
          <div>
            <span className="eyebrow accent">Recommended for Your Journey</span>
            <h2 className="section-title">Perfect for your remaining time</h2>
          </div>
          <p className="section-note">Smart picks use journey duration, remaining time, language preference, and watch history.</p>
        </div>

        <div className="recommend-grid">
          {recommendedForJourney.map((item) => (
            <button key={item.id} type="button" className="recommend-card" onClick={() => handlePlay(item.id)}>
              <div className="card-topline">
                <span className="pill strong">{item.language}</span>
                <span className="muted">{item.durationMinutes}m</span>
              </div>
              <h3>{item.title}</h3>
              <p className="muted">{item.description}</p>
              <div className="pill-row wrap">
                <span className="pill">{item.category}</span>
                <span className="pill">{item.partner}</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="section stack">
        <div className="section-heading compact">
          <div>
            <span className="eyebrow accent">Recently Added Content</span>
            <h2 className="section-title">New short-form and partner uploads</h2>
          </div>
          <p className="section-note">Fresh content is always surfaced near the top for quick discovery.</p>
        </div>

        <div className="shelf-row slim">
          {recentlyAdded.map((item) => (
            <button key={item.id} type="button" className="content-card recent-card" onClick={() => handlePlay(item.id)}>
              <div className="card-topline">
                <span className="pill">New</span>
                <span className="muted">{item.language}</span>
              </div>
              <h3>{item.title}</h3>
              <p className="muted">{item.description}</p>
              <span className="pill subtle">{item.category}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
