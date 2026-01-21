"use client"

import { mockRentalVehicles, mockActivities } from "@/lib/mock-data"
import { notFound } from "next/navigation"
import { Car, MapPin, Calendar, Check, Plus, Minus, ChevronRight, ChevronLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState, useMemo } from "react"
import type { BookingStep, GearSelection, ActivitySelection } from "@/types"

interface RentalDetailPageProps {
  params: { id: string }
}

export default function RentalDetailPage({ params }: RentalDetailPageProps) {
  const { id } = params
  const rental = mockRentalVehicles.find((r) => r.id === id)

  if (!rental) {
    notFound()
  }

  return <RentalBookingFlow rental={rental} />
}


function RentalBookingFlow({ rental }: { rental: any }) {
  const { vehicle } = rental

  // ステップ管理
  const [currentStep, setCurrentStep] = useState<BookingStep>('vehicle')
  
  // 予約データの状態管理
  const [startDate, setStartDate] = useState<string>("")
  const [endDate, setEndDate] = useState<string>("")
  const [selectedVehicleOptions, setSelectedVehicleOptions] = useState<string[]>([])
  const [gearSelections, setGearSelections] = useState<Map<string, number>>(new Map())
  const [activitySelections, setActivitySelections] = useState<Map<string, { participants: number; date: string }>>(new Map())

  // オプションをカテゴリ別にフィルタリング
  const vehicleOptions = rental.options.filter((opt: any) => opt.category === 'Vehicle')
  const gearOptions = rental.options.filter((opt: any) => opt.category === 'Gear')
  const activityOptions = rental.options.filter((opt: any) => opt.category === 'Activity')

  // レンタル日数の計算
  const rentalDays = useMemo(() => {
    if (!startDate || !endDate) return 0
    const start = new Date(startDate)
    const end = new Date(endDate)
    const diff = end.getTime() - start.getTime()
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)))
  }, [startDate, endDate])

  // 料金計算
  const priceBreakdown = useMemo(() => {
    if (rentalDays === 0) {
      return {
        vehicleBase: 0,
        vehicleOptions: 0,
        gear: 0,
        activities: 0,
        total: 0,
      }
    }

    const vehicleBase = rental.pricePerDay * rentalDays

    const vehicleOptionsPrice = selectedVehicleOptions.reduce((sum, optId) => {
      const option = vehicleOptions.find((opt: any) => opt.id === optId)
      if (!option) return sum
      return sum + (option.price * (option.type === 'PerDay' ? rentalDays : 1))
    }, 0)

    const gearPrice = Array.from(gearSelections.entries()).reduce<number>((sum, [gearId, quantity]) => {
      const gear = gearOptions.find((opt: any) => opt.id === gearId)
      if (!gear || quantity === 0) return sum
      return sum + (gear.price * quantity * rentalDays)
    }, 0)

    const activitiesPrice = Array.from(activitySelections.entries()).reduce<number>((sum, [actId, { participants }]) => {
      const activity = activityOptions.find((opt: any) => opt.id === actId)
      if (!activity || participants === 0) return sum
      return sum + (activity.price * participants)
    }, 0)

    const total = vehicleBase + vehicleOptionsPrice + gearPrice + activitiesPrice

    return {
      vehicleBase,
      vehicleOptions: vehicleOptionsPrice,
      gear: gearPrice,
      activities: activitiesPrice,
      total,
    }
  }, [rentalDays, selectedVehicleOptions, gearSelections, activitySelections, rental, vehicleOptions, gearOptions, activityOptions])

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ja-JP', {
      style: 'currency',
      currency: 'JPY',
    }).format(price)
  }

  const toggleVehicleOption = (optionId: string) => {
    setSelectedVehicleOptions(prev =>
      prev.includes(optionId)
        ? prev.filter(id => id !== optionId)
        : [...prev, optionId]
    )
  }

  const updateGearQuantity = (gearId: string, change: number) => {
    setGearSelections(prev => {
      const newMap = new Map(prev)
      const currentQty = newMap.get(gearId) || 0
      const gear = gearOptions.find((opt: any) => opt.id === gearId)
      const maxStock = gear?.stock || 10
      const newQty = Math.max(0, Math.min(maxStock, currentQty + change))
      
      if (newQty === 0) {
        newMap.delete(gearId)
      } else {
        newMap.set(gearId, newQty)
      }
      return newMap
    })
  }

  const updateActivitySelection = (actId: string, participants: number, date: string) => {
    setActivitySelections(prev => {
      const newMap = new Map(prev)
      if (participants === 0) {
        newMap.delete(actId)
      } else {
        newMap.set(actId, { participants, date })
      }
      return newMap
    })
  }

  const canProceed = () => {
    switch (currentStep) {
      case 'vehicle':
        return startDate !== "" && endDate !== "" && rentalDays > 0
      case 'gear':
        return true // ギアはオプションなのでスキップ可能
      case 'activity':
        // アクティビティの日付がすべてレンタル期間内かチェック
        if (activitySelections.size === 0) return true // スキップ可能
        for (const [_, { date }] of activitySelections) {
          if (!date || date < startDate || date > endDate) {
            return false
          }
        }
        return true
      case 'confirm':
        return true
      default:
        return false
    }
  }

  const nextStep = () => {
    const steps: BookingStep[] = ['vehicle', 'gear', 'activity', 'confirm']
    const currentIndex = steps.indexOf(currentStep)
    if (currentIndex < steps.length - 1 && canProceed()) {
      setCurrentStep(steps[currentIndex + 1])
    }
  }

  const prevStep = () => {
    const steps: BookingStep[] = ['vehicle', 'gear', 'activity', 'confirm']
    const currentIndex = steps.indexOf(currentStep)
    if (currentIndex > 0) {
      setCurrentStep(steps[currentIndex - 1])
    }
  }

  const getStepNumber = (step: BookingStep) => {
    const steps: BookingStep[] = ['vehicle', 'gear', 'activity', 'confirm']
    return steps.indexOf(step) + 1
  }

  return (
    <main className="min-h-screen">
      <div className="pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <nav className="mb-6 text-sm text-muted-foreground">
            <ol className="flex items-center gap-2">
              <li><a href="/rental/search" className="hover:text-primary">レンタル</a></li>
              <li>/</li>
              <li className="text-foreground">{vehicle.name}</li>
            </ol>
          </nav>

          {/* Progress Indicator */}
          <div className="mb-8">
            <div className="flex items-center justify-between max-w-2xl mx-auto">
              {(['vehicle', 'gear', 'activity', 'confirm'] as BookingStep[]).map((step, index) => {
                const stepLabels = {
                  vehicle: '車両選択',
                  gear: 'ギア',
                  activity: 'アクティビティ',
                  confirm: '確認'
                }
                const isActive = step === currentStep
                const isComplete = getStepNumber(step) < getStepNumber(currentStep)
                
                return (
                  <div key={step} className="flex items-center flex-1">
                    <div className="flex flex-col items-center flex-1">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-colors ${
                        isActive ? 'bg-primary text-primary-foreground' :
                        isComplete ? 'bg-primary/20 text-primary' :
                        'bg-muted text-muted-foreground'
                      }`}>
                        {index + 1}
                      </div>
                      <p className={`text-xs mt-2 ${isActive ? 'text-primary font-semibold' : 'text-muted-foreground'}`}>
                        {stepLabels[step]}
                      </p>
                    </div>
                    {index < 3 && (
                      <div className={`h-0.5 flex-1 mx-2 ${isComplete ? 'bg-primary' : 'bg-muted'}`} />
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Vehicle Info */}
              <div className="bg-card rounded-xl p-6 border border-border">
                <div className="relative h-64 bg-muted rounded-xl overflow-hidden mb-4">
                  <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                    <Car className="w-16 h-16" />
                  </div>
                </div>
                <h1 className="text-2xl font-bold text-foreground mb-2">{vehicle.name}</h1>
                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    <span>{rental.location}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <span>即日利用可</span>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">{vehicle.description}</p>
              </div>

              {/* Step Content */}
              {currentStep === 'vehicle' && (
                <VehicleStep
                  startDate={startDate}
                  endDate={endDate}
                  setStartDate={setStartDate}
                  setEndDate={setEndDate}
                  rentalDays={rentalDays}
                  vehicleOptions={vehicleOptions}
                  selectedVehicleOptions={selectedVehicleOptions}
                  toggleVehicleOption={toggleVehicleOption}
                  formatPrice={formatPrice}
                  vehicle={vehicle}
                />
              )}

              {currentStep === 'gear' && (
                <GearStep
                  gearOptions={gearOptions}
                  gearSelections={gearSelections}
                  updateGearQuantity={updateGearQuantity}
                  formatPrice={formatPrice}
                  rentalDays={rentalDays}
                />
              )}

              {currentStep === 'activity' && (
                <ActivityStep
                  activityOptions={activityOptions}
                  activitySelections={activitySelections}
                  updateActivitySelection={updateActivitySelection}
                  formatPrice={formatPrice}
                  startDate={startDate}
                  endDate={endDate}
                />
              )}

              {currentStep === 'confirm' && (
                <ConfirmStep
                  vehicle={vehicle}
                  rental={rental}
                  startDate={startDate}
                  endDate={endDate}
                  rentalDays={rentalDays}
                  selectedVehicleOptions={selectedVehicleOptions}
                  gearSelections={gearSelections}
                  activitySelections={activitySelections}
                  vehicleOptions={vehicleOptions}
                  gearOptions={gearOptions}
                  activityOptions={activityOptions}
                  priceBreakdown={priceBreakdown}
                  formatPrice={formatPrice}
                />
              )}

              {/* Navigation Buttons */}
              <div className="flex items-center justify-between gap-4">
                <Button
                  variant="outline"
                  onClick={prevStep}
                  disabled={currentStep === 'vehicle'}
                  className="flex items-center gap-2"
                >
                  <ChevronLeft className="w-4 h-4" />
                  戻る
                </Button>
                {currentStep !== 'confirm' ? (
                  <Button
                    onClick={nextStep}
                    disabled={!canProceed()}
                    className="flex items-center gap-2"
                  >
                    次へ
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                ) : (
                  <Button
                    disabled={!canProceed()}
                    className="bg-primary hover:bg-primary/90"
                  >
                    予約を確定する
                  </Button>
                )}
              </div>
            </div>

            {/* Price Summary Sidebar */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 bg-card rounded-xl p-6 border border-border">
                <h3 className="text-lg font-semibold mb-4">料金サマリー</h3>
                
                <div className="space-y-3 text-sm mb-6">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">車両料金 ({rentalDays}日)</span>
                    <span className="font-medium">{formatPrice(priceBreakdown.vehicleBase)}</span>
                  </div>
                  
                  {priceBreakdown.vehicleOptions > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">車両オプション</span>
                      <span className="font-medium">{formatPrice(priceBreakdown.vehicleOptions)}</span>
                    </div>
                  )}
                  
                  {priceBreakdown.gear > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">ギア ({rentalDays}日)</span>
                      <span className="font-medium">{formatPrice(priceBreakdown.gear)}</span>
                    </div>
                  )}
                  
                  {priceBreakdown.activities > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">アクティビティ</span>
                      <span className="font-medium">{formatPrice(priceBreakdown.activities)}</span>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-border">
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-bold">合計</span>
                    <span className="text-2xl font-bold text-primary">{formatPrice(priceBreakdown.total)}</span>
                  </div>
                </div>

                {rentalDays > 0 && (
                  <div className="mt-4 text-xs text-muted-foreground text-center">
                    {startDate && endDate && (
                      <p>{new Date(startDate).toLocaleDateString('ja-JP')} 〜 {new Date(endDate).toLocaleDateString('ja-JP')}</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

// ステップコンポーネント
function VehicleStep({ startDate, endDate, setStartDate, setEndDate, rentalDays, vehicleOptions, selectedVehicleOptions, toggleVehicleOption, formatPrice, vehicle }: any) {
  return (
    <div className="space-y-6">
      <div className="bg-card rounded-xl p-6 border border-border">
        <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-primary" />
          レンタル期間
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              利用開始日
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              利用終了日
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              min={startDate}
              className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>
        {rentalDays > 0 && (
          <div className="mt-4 bg-primary/10 rounded-lg p-3">
            <p className="text-sm font-medium text-center text-primary">
              レンタル期間: {rentalDays}日間
            </p>
          </div>
        )}
      </div>

      <div className="bg-card rounded-xl p-6 border border-border">
        <h3 className="font-semibold text-foreground mb-4">車両スペック</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground mb-1">車種タイプ</p>
            <p className="font-medium">{vehicle.type}</p>
          </div>
          <div>
            <p className="text-muted-foreground mb-1">乗車定員</p>
            <p className="font-medium">{vehicle.specs.capacity}名</p>
          </div>
          <div>
            <p className="text-muted-foreground mb-1">就寝定員</p>
            <p className="font-medium">{vehicle.specs.sleepCapacity}名</p>
          </div>
        </div>
      </div>

      <div className="bg-card rounded-xl p-6 border border-border">
        <h3 className="font-semibold text-foreground mb-4">標準装備</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {vehicle.features.map((feature: string) => (
            <div key={feature} className="flex items-center gap-2">
              <Check className="w-4 h-4 text-primary" />
              <span className="text-sm">{feature}</span>
            </div>
          ))}
        </div>
      </div>

      {vehicleOptions.length > 0 && (
        <div className="bg-card rounded-xl p-6 border border-border">
          <h3 className="font-semibold text-foreground mb-4">車両オプション</h3>
          <div className="space-y-3">
            {vehicleOptions.map((option: any) => (
              <label
                key={option.id}
                className="flex items-center justify-between py-3 border-b border-border last:border-0 cursor-pointer hover:bg-muted/50 px-3 rounded-lg transition-colors"
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={selectedVehicleOptions.includes(option.id)}
                    onChange={() => toggleVehicleOption(option.id)}
                    className="w-4 h-4 text-primary"
                  />
                  <div>
                    <p className="font-medium">{option.name}</p>
                    <p className="text-sm text-muted-foreground">{option.description}</p>
                  </div>
                </div>
                <p className="font-medium text-primary">
                  {formatPrice(option.price)}
                  <span className="text-xs text-muted-foreground">/{option.type === 'PerDay' ? '日' : '回'}</span>
                </p>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function GearStep({ gearOptions, gearSelections, updateGearQuantity, formatPrice, rentalDays }: any) {
  return (
    <div className="bg-card rounded-xl p-6 border border-border">
      <h3 className="font-semibold text-foreground mb-2">ギア・装備レンタル</h3>
      <p className="text-sm text-muted-foreground mb-4">
        雪国・秋田での車中泊に便利な装備です（レンタル期間: {rentalDays}日間）
      </p>
      {gearOptions.length === 0 ? (
        <p className="text-muted-foreground text-center py-8">利用可能なギアはありません</p>
      ) : (
        <div className="space-y-4">
          {gearOptions.map((gear: any) => {
            const quantity = gearSelections.get(gear.id) || 0
            return (
              <div
                key={gear.id}
                className="flex items-center justify-between py-4 border-b border-border last:border-0"
              >
                <div className="flex-1">
                  <p className="font-medium">{gear.name}</p>
                  <p className="text-sm text-muted-foreground mb-1">{gear.description}</p>
                  <p className="text-sm text-primary font-medium">
                    {formatPrice(gear.price)}
                    <span className="text-xs text-muted-foreground">/{gear.unit}・日</span>
                    {gear.stock && <span className="ml-2 text-xs text-muted-foreground">（在庫: {gear.stock}{gear.unit}）</span>}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => updateGearQuantity(gear.id, -1)}
                    disabled={quantity === 0}
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <span className="w-8 text-center font-medium">{quantity}</span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => updateGearQuantity(gear.id, 1)}
                    disabled={quantity >= (gear.stock || 10)}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      )}
      <p className="text-xs text-muted-foreground mt-4 text-center">
        ギアが不要な場合は「次へ」をクリックしてスキップできます
      </p>
    </div>
  )
}

function ActivityStep({ activityOptions, activitySelections, updateActivitySelection, formatPrice, startDate, endDate }: any) {
  return (
    <div className="bg-card rounded-xl p-6 border border-border">
      <h3 className="font-semibold text-foreground mb-2">秋田県アクティビティ</h3>
      <p className="text-sm text-muted-foreground mb-4">
        旅をもっと楽しく！現地アクティビティを予約できます
      </p>
      {activityOptions.length === 0 ? (
        <p className="text-muted-foreground text-center py-8">利用可能なアクティビティはありません</p>
      ) : (
        <div className="space-y-6">
          {activityOptions.map((activity: any) => {
            const selection = activitySelections.get(activity.id) || { participants: 0, date: startDate || '' }
            return (
              <div
                key={activity.id}
                className="p-4 border border-border rounded-lg"
              >
                <div className="mb-3">
                  <p className="font-medium mb-1">{activity.name}</p>
                  <p className="text-sm text-muted-foreground mb-2">{activity.description}</p>
                  <p className="text-sm text-primary font-medium">
                    {formatPrice(activity.price)}
                    <span className="text-xs text-muted-foreground">/{activity.unit}</span>
                  </p>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-foreground mb-1">
                      参加人数
                    </label>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const newParticipants = Math.max(0, selection.participants - 1)
                          updateActivitySelection(activity.id, newParticipants, selection.date)
                        }}
                        disabled={selection.participants === 0}
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                      <span className="w-8 text-center font-medium">{selection.participants}</span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const newParticipants = selection.participants + 1
                          updateActivitySelection(activity.id, newParticipants, selection.date)
                        }}
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-xs font-medium text-foreground mb-1">
                      参加日
                    </label>
                    <input
                      type="date"
                      value={selection.date}
                      onChange={(e) => updateActivitySelection(activity.id, selection.participants, e.target.value)}
                      min={startDate}
                      max={endDate}
                      className="w-full px-3 py-2 text-sm bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                      disabled={selection.participants === 0}
                    />
                  </div>
                </div>
                
                {selection.participants > 0 && selection.date && (
                  <div className="mt-3 text-xs text-primary bg-primary/10 rounded px-3 py-2">
                    {selection.participants}名 × {formatPrice(activity.price)} = {formatPrice(activity.price * selection.participants)}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
      <p className="text-xs text-muted-foreground mt-4 text-center">
        アクティビティが不要な場合は「次へ」をクリックしてスキップできます
      </p>
    </div>
  )
}

function ConfirmStep({ vehicle, rental, startDate, endDate, rentalDays, selectedVehicleOptions, gearSelections, activitySelections, vehicleOptions, gearOptions, activityOptions, priceBreakdown, formatPrice }: any) {
  return (
    <div className="space-y-6">
      <div className="bg-card rounded-xl p-6 border border-border">
        <h3 className="font-semibold text-foreground mb-4">予約内容の確認</h3>
        
        {/* 車両情報 */}
        <div className="mb-6">
          <h4 className="text-sm font-medium text-muted-foreground mb-2">車両</h4>
          <p className="font-medium">{vehicle.name}</p>
          <p className="text-sm text-muted-foreground">
            {new Date(startDate).toLocaleDateString('ja-JP')} 〜 {new Date(endDate).toLocaleDateString('ja-JP')} ({rentalDays}日間)
          </p>
        </div>

        {/* 車両オプション */}
        {selectedVehicleOptions.length > 0 && (
          <div className="mb-6">
            <h4 className="text-sm font-medium text-muted-foreground mb-2">車両オプション</h4>
            <ul className="space-y-1">
              {selectedVehicleOptions.map((optId: string) => {
                const option = vehicleOptions.find((opt: any) => opt.id === optId)
                return option && (
                  <li key={optId} className="text-sm flex items-center justify-between">
                    <span>{option.name}</span>
                    <span className="text-muted-foreground">{formatPrice(option.price * (option.type === 'PerDay' ? rentalDays : 1))}</span>
                  </li>
                )
              })}
            </ul>
          </div>
        )}

        {/* ギア */}
        {gearSelections.size > 0 && (
          <div className="mb-6">
            <h4 className="text-sm font-medium text-muted-foreground mb-2">レンタルギア</h4>
            <ul className="space-y-1">
              {(Array.from(gearSelections.entries()) as [string, number][]).map(([gearId, quantity]) => {
                const gear = gearOptions.find((opt: any) => opt.id === gearId)
                return gear && (
                  <li key={gearId} className="text-sm flex items-center justify-between">
                    <span>{gear.name} × {quantity}</span>
                    <span className="text-muted-foreground">{formatPrice(gear.price * quantity * rentalDays)}</span>
                  </li>
                )
              })}
            </ul>
          </div>
        )}

        {/* アクティビティ */}
        {activitySelections.size > 0 && (
          <div className="mb-6">
            <h4 className="text-sm font-medium text-muted-foreground mb-2">アクティビティ</h4>
            <ul className="space-y-2">
              {(Array.from(activitySelections.entries()) as [string, { participants: number; date: string }][]).map(([actId, { participants, date }]) => {
                const activity = activityOptions.find((opt: any) => opt.id === actId)
                return activity && (
                  <li key={actId} className="text-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{activity.name}</span>
                      <span className="text-muted-foreground">{formatPrice(activity.price * participants)}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {new Date(date).toLocaleDateString('ja-JP')} · {participants}名
                    </p>
                  </li>
                )
              })}
            </ul>
          </div>
        )}

        {/* 料金内訳 */}
        <div className="pt-4 border-t border-border space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">車両料金</span>
            <span>{formatPrice(priceBreakdown.vehicleBase)}</span>
          </div>
          {priceBreakdown.vehicleOptions > 0 && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">オプション</span>
              <span>{formatPrice(priceBreakdown.vehicleOptions)}</span>
            </div>
          )}
          {priceBreakdown.gear > 0 && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">ギア</span>
              <span>{formatPrice(priceBreakdown.gear)}</span>
            </div>
          )}
          {priceBreakdown.activities > 0 && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">アクティビティ</span>
              <span>{formatPrice(priceBreakdown.activities)}</span>
            </div>
          )}
          <div className="flex items-center justify-between pt-3 border-t border-border font-bold text-lg">
            <span>合計</span>
            <span className="text-primary">{formatPrice(priceBreakdown.total)}</span>
          </div>
        </div>
      </div>

      <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4">
        <p className="text-sm text-amber-800 dark:text-amber-200">
          「予約を確定する」をクリックすると、予約が完了します。キャンセルポリシーをご確認の上、お進みください。
        </p>
      </div>
    </div>
  )
}
